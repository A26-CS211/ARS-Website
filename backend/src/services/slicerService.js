const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");
const { promisify } = require("util");
const pool = require("../config/db");

const execFileAsync = promisify(execFile);
const readFileAsync = promisify(fs.readFile);
const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);
const renameAsync = promisify(fs.rename);
const mkdirAsync = promisify(fs.mkdir);

// OrcaSlicer binary path
const ORCA_SLICER_PATH =
  process.platform === "win32"
    ? "C:\\Program Files\\OrcaSlicer\\orca-slicer.exe"
    : "/usr/local/bin/orca-slicer"; // Adjust for Linux/macOS if needed

const PROFILES_DIR = path.join(__dirname, "../../profiles");
const TEMP_DIR = path.join(__dirname, "../../temp");

// Slicing artifacts are staged here after slicing. They are only inserted
// into PostgreSQL (slice_jobs) once the customer's invoice has been paid.
const STORAGE_DIR = path.join(__dirname, "../../storage");
const STORAGE_UPLOADS_DIR = path.join(STORAGE_DIR, "uploads");
const STORAGE_SLICED_DIR = path.join(STORAGE_DIR, "sliced");

const OUTPUT_MIME_TYPE =
  "application/vnd.ms-package.3dmanufacturing-3dmodel+xml";

// Ensure directories exist
async function ensureDirectories() {
  await mkdirAsync(TEMP_DIR, { recursive: true });
  await mkdirAsync(path.join(TEMP_DIR, "uploads"), { recursive: true });
  await mkdirAsync(STORAGE_UPLOADS_DIR, { recursive: true });
  await mkdirAsync(STORAGE_SLICED_DIR, { recursive: true });
}

// Map UI patterns to OrcaSlicer pattern names
const PATTERN_MAP = {
  Gyroid: "gyroid",
  Grid: "grid",
  Cubic: "cubic",
  Rectilinear: "rectilinear",
  Honeycomb: "honeycomb",
};

// Map materials to filament profiles
const MATERIAL_MAP = {
  "PLA Plus": "ARS_PLA_Plus_2.json",
  PETG: "ARS_PETG.json",
};

// Map presets to process profiles
const PRESET_MAP = {
  "0.08mm High Quality": "ARS_0.08mm_High_Quality.json",
  "0.12mm High Quality": "ARS_0.12mm_High_Quality.json",
  "0.16mm Standard": "ARS_0.16mm_Standard.json",
  "0.16mm High Quality": "ARS_0.16mm_High_Quality.json",
  "0.20mm Standard @BBL P2S": "ARS_0.20mm_Standard.json",
  "0.20mm High Quality": "ARS_0.20mm_High_Quality.json",
  "0.24mm Standard": "ARS_0.24mm_Standard.json",
};

// Map presets to machine profiles
const MACHINE_PROFILE_MAP = {
  "0.20mm Standard @BBL P2S": "ARS_P2S.json",
};

// Default machine profile (A1 for all other presets)
const DEFAULT_MACHINE_PROFILE = "ARS_A1.json";

function formatPrintTime(seconds) {
  const totalMinutes = Math.ceil(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
}

const PREDICTION_TAG_RE = /<[a-z_]+[^>]*key\s*=\s*["']prediction["'][^>]*>/gi;
const PREDICTION_VALUE_RE = /value\s*=\s*["']([\d.]+)["']/i;

function parseSliceMetadata(sliceInfoContent) {
  const tags = sliceInfoContent.match(PREDICTION_TAG_RE) || [];
  const printTimeSeconds = tags.reduce((total, tag) => {
    const value = Number.parseFloat((tag.match(PREDICTION_VALUE_RE) || [])[1]);
    return Number.isFinite(value) ? total + value : total;
  }, 0);

  if (!Number.isFinite(printTimeSeconds) || printTimeSeconds <= 0) {
    throw new Error("OrcaSlicer tidak menghasilkan estimasi waktu printing");
  }

  const plateCount = Math.max(
    (sliceInfoContent.match(/<plate\b/gi) || []).length,
    1,
  );
  return { printTimeSeconds, plateCount };
}

function parseGcodeStats(gcodeContents) {
  let filamentVolumeCm3 = 0;
  let layerCount = 0;

  for (const content of gcodeContents) {
    const volumeMatch = content.match(
      /;\s*filament used \[cm3\]\s*=\s*([\d.]+)/,
    );
    if (volumeMatch) filamentVolumeCm3 += Number.parseFloat(volumeMatch[1]);

    const layerMatch = content.match(/;\s*total layer number:\s*(\d+)/);
    if (layerMatch) layerCount += Number.parseInt(layerMatch[1], 10);
  }

  return { filamentVolumeCm3, layerCount };
}

function extractPrintTimeSeconds(sliceInfoContent) {
  return parseSliceMetadata(sliceInfoContent).printTimeSeconds;
}

function getMachineProfile(preset) {
  return MACHINE_PROFILE_MAP[preset] || DEFAULT_MACHINE_PROFILE;
}

function buildSlicerArgs({
  machineProfile,
  processProfile,
  filamentProfile,
  outputPath,
  logPath,
  modelPaths,
}) {
  return [
    "--debug",
    "2",
    "--logfile",
    logPath,
    "--load-settings",
    `${machineProfile};${processProfile}`,
    "--load-filaments",
    filamentProfile,
    "--orient",
    "1",
    "--arrange",
    "1",
    "--slice",
    "0",
    "--export-3mf",
    outputPath,
    ...modelPaths,
  ];
}

function archiveModelInputs(models) {
  const zip = new AdmZip();
  const used = new Set();

  for (const model of models) {
    const original = path.basename(model.originalFilename || model.path);
    const ext = path.extname(original);
    const stem = original.slice(0, original.length - ext.length);
    let name = original;
    let counter = 2;

    while (used.has(name)) {
      name = `${stem}_${counter}${ext}`;
      counter += 1;
    }

    used.add(name);
    zip.addLocalFile(model.path, "", name);
  }

  return zip.toBuffer();
}

/**
 * Slice a 3D model using OrcaSlicer CLI.
 *
 * The resulting artifacts are NOT written to the database here. They are
 * staged on disk and returned to the caller; they only get persisted into
 * `slice_jobs` via `persistSliceJob` after the order has been paid.
 */
async function sliceModel(params) {
  const { models, material, preset, infillDensity, infillPattern, color } =
    params;

  const modelPaths = models.map((model) => model.path);
  const isMultiModel = models.length > 1;
  const primaryModel = models[0];
  const displayName = isMultiModel
    ? `${primaryModel.originalFilename} +${models.length - 1}`
    : primaryModel.originalFilename || path.basename(primaryModel.path);

  await ensureDirectories();

  const jobId = `slice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Get profile paths
  const machineProfileName = getMachineProfile(preset);
  const machineProfile = path.join(PROFILES_DIR, "machine", machineProfileName);
  const filamentProfile = path.join(
    PROFILES_DIR,
    "filament",
    MATERIAL_MAP[material] || "ARS_PLA_Plus_2.json",
  );
  const processProfileSrc = path.join(
    PROFILES_DIR,
    "process",
    PRESET_MAP[preset] || "ARS_0.20mm_Standard.json",
  );

  // Verify profiles exist
  if (!fs.existsSync(machineProfile)) {
    throw new Error(`Machine profile not found: ${machineProfile}`);
  }
  if (!fs.existsSync(filamentProfile)) {
    throw new Error(`Filament profile not found: ${filamentProfile}`);
  }
  if (!fs.existsSync(processProfileSrc)) {
    throw new Error(`Process profile not found: ${processProfileSrc}`);
  }

  // Clone process profile to temp and modify
  const tempProcessProfile = path.join(TEMP_DIR, `${jobId}_process.json`);
  const processConfig = JSON.parse(
    await readFileAsync(processProfileSrc, "utf8"),
  );

  // Override infill & adhesion settings
  processConfig.sparse_infill_pattern = PATTERN_MAP[infillPattern] || "gyroid";
  processConfig.sparse_infill_density = `${infillDensity}%`;
  processConfig.skirt_loops = "0";
  processConfig.brim_type = "no_brim";

  await writeFileAsync(
    tempProcessProfile,
    JSON.stringify(processConfig, null, 2),
  );

  // Output paths
  const output3mfPath = path.join(TEMP_DIR, `${jobId}.gcode.3mf`);
  const logPath = path.join(TEMP_DIR, `${jobId}.log`);

  // Build OrcaSlicer command (no --datadir needed, profiles are standalone).
  // Every model path goes into ONE invocation: --arrange 1 lays them out the
  // same way pressing "A" does in the GUI, spilling onto further plates when
  // they do not fit a single bed.
  const args = buildSlicerArgs({
    machineProfile,
    processProfile: tempProcessProfile,
    filamentProfile,
    outputPath: output3mfPath,
    logPath,
    modelPaths,
  });

  console.log("Running OrcaSlicer:", ORCA_SLICER_PATH, args.join(" "));

  let inputStoragePath;
  let outputStoragePath;
  let metaPath;

  try {
    // Run OrcaSlicer CLI
    const { stdout, stderr } = await execFileAsync(ORCA_SLICER_PATH, args, {
      timeout: 300000, // 5 minutes: multi-model sets take longer
      windowsHide: true,
    });

    console.log("OrcaSlicer stdout:", stdout);
    if (stderr) console.log("OrcaSlicer stderr:", stderr);

    // Check if output file exists
    if (!fs.existsSync(output3mfPath)) {
      throw new Error("Slicing failed: output file not created");
    }

    // Extract 3MF and parse metadata. A set of models can be spread over
    // several plates, so every plate gcode contributes to the totals.
    const zip = new AdmZip(output3mfPath);
    const sliceInfoEntry = zip.getEntry("Metadata/slice_info.config");
    const gcodeEntries = zip
      .getEntries()
      .filter((entry) => /^Metadata\/plate_\d+\.gcode$/.test(entry.entryName));

    if (!sliceInfoEntry || gcodeEntries.length === 0) {
      throw new Error("Required metadata not found in 3MF output");
    }

    const sliceInfoContent = sliceInfoEntry.getData().toString("utf8");
    const gcodeContents = gcodeEntries.map((entry) =>
      entry.getData().toString("utf8"),
    );

    // Extract print time and plate count across every plate
    const { printTimeSeconds, plateCount } =
      parseSliceMetadata(sliceInfoContent);

    const { filamentVolumeCm3, layerCount } = parseGcodeStats(gcodeContents);

    // Calculate weight from volume (PLA density = 1.24 g/cm³, PETG = 1.27 g/cm³)
    // Use material-specific density
    const densityMap = {
      "PLA Plus": 1.24,
      PETG: 1.27,
    };
    const density = densityMap[material] || 1.24;
    const weightGram = filamentVolumeCm3 * density;

    // Calculate price (Rp 450/gram only)
    const filamentCost = Math.ceil(weightGram * 450);
    const printTimeMinutes = Math.ceil(printTimeSeconds / 60);
    const finalPrice = filamentCost;

    // Format print time
    const printTimeFormatted = formatPrintTime(printTimeSeconds);

    // Stage input + output on disk (not yet in the database). The DB insert
    // happens in `persistSliceJob` after payment verification.
    const inputExt =
      path
        .extname(primaryModel.originalFilename || primaryModel.path)
        .toLowerCase() || ".stl";
    inputStoragePath = path.join(
      STORAGE_UPLOADS_DIR,
      isMultiModel ? `${jobId}.zip` : `${jobId}${inputExt}`,
    );
    outputStoragePath = path.join(STORAGE_SLICED_DIR, `${jobId}.gcode.3mf`);
    metaPath = path.join(STORAGE_SLICED_DIR, `${jobId}.meta.json`);

    if (isMultiModel) {
      // Several originals, one BYTEA column: archive them together.
      await writeFileAsync(inputStoragePath, archiveModelInputs(models));
      await Promise.allSettled(models.map((model) => unlinkAsync(model.path)));
    } else {
      await renameAsync(primaryModel.path, inputStoragePath);
    }
    await renameAsync(output3mfPath, outputStoragePath);

    const meta = {
      jobId,
      originalFilename: displayName,
      inputMimeType: isMultiModel
        ? "application/zip"
        : primaryModel.mimeType || "application/octet-stream",
      inputStoragePath,
      outputStoragePath,
      modelCount: models.length,
      plateCount,
      modelFilenames: models.map((model) => model.originalFilename),
      material,
      preset,
      infillDensity,
      infillPattern,
      color,
      finalPrice,
      printTimeSeconds,
      printTimeMinutes,
      weightGram: Math.round(weightGram * 100) / 100,
      layerCount,
    };
    await writeFileAsync(metaPath, JSON.stringify(meta, null, 2));

    // Cleanup temp files (artifacts now staged under storage/)
    try {
      await unlinkAsync(tempProcessProfile);
      await unlinkAsync(logPath);
    } catch (err) {
      console.warn("Cleanup warning:", err.message);
    }

    return {
      jobId,
      modelCount: models.length,
      plateCount,
      weightGram: Math.round(weightGram * 100) / 100,
      layerCount,
      printTimeSeconds,
      printTimeMinutes,
      printTimeFormatted,
      finalPrice,
      fileUrl: `/api/v1/slices/${jobId}/file`,
    };
  } catch (error) {
    // Read log file for diagnostics before cleanup
    let logContent = "";
    try {
      if (fs.existsSync(logPath)) {
        const fullLog = fs.readFileSync(logPath, "utf8");
        const lines = fullLog.split("\n");
        const lastLines = lines.slice(-15).join("\n");
        logContent = `\n\nLast 15 lines of OrcaSlicer log:\n${lastLines}`;
      }
    } catch (logErr) {
      console.warn("Could not read log:", logErr.message);
    }

    // Cleanup on error (both temp and any already-staged files)
    const pathsToClean = [
      tempProcessProfile,
      output3mfPath,
      logPath,
      ...modelPaths,
      inputStoragePath,
      outputStoragePath,
      metaPath,
    ];
    for (const filePath of pathsToClean) {
      if (!filePath) continue;
      try {
        if (fs.existsSync(filePath)) await unlinkAsync(filePath);
      } catch (cleanupErr) {
        console.warn("Cleanup error:", cleanupErr.message);
      }
    }

    // Throw enhanced error with log content
    const enhancedError = new Error(error.message + logContent);
    enhancedError.originalError = error;
    throw enhancedError;
  }
}

/**
 * Move a staged slice job into the database. Called after an invoice is
 * verified as paid.
 */
async function persistSliceJob(jobId, userId, orderId) {
  const metaPath = path.join(STORAGE_SLICED_DIR, `${jobId}.meta.json`);

  if (!fs.existsSync(metaPath)) {
    throw new Error(`Slice job metadata not found: ${jobId}`);
  }

  const meta = JSON.parse(await readFileAsync(metaPath, "utf8"));

  const [inputFile, outputFile] = await Promise.all([
    readFileAsync(meta.inputStoragePath),
    readFileAsync(meta.outputStoragePath),
  ]);

  await pool.query(
    `INSERT INTO slice_jobs (
       id, user_id, order_id, original_filename, input_mime_type, input_file,
       output_filename, output_mime_type, output_file, material, preset,
       infill, pattern, color, estimated_cost, estimated_time_seconds,
       estimated_time_minutes, filament_used, layer_count, model_count,
       plate_count
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
    [
      jobId,
      userId,
      orderId,
      meta.originalFilename,
      meta.inputMimeType || "application/octet-stream",
      inputFile,
      `${jobId}.gcode.3mf`,
      OUTPUT_MIME_TYPE,
      outputFile,
      meta.material,
      meta.preset,
      meta.infillDensity,
      meta.infillPattern,
      meta.color,
      meta.finalPrice,
      meta.printTimeSeconds,
      meta.printTimeMinutes,
      meta.weightGram,
      meta.layerCount,
      meta.modelCount || 1,
      meta.plateCount || 1,
    ],
  );

  // Artifacts now live in PostgreSQL; remove the staged files.
  await Promise.allSettled([
    unlinkAsync(metaPath),
    unlinkAsync(meta.inputStoragePath),
    unlinkAsync(meta.outputStoragePath),
  ]);

  return { jobId };
}

module.exports = {
  extractPrintTimeSeconds,
  parseSliceMetadata,
  parseGcodeStats,
  buildSlicerArgs,
  archiveModelInputs,
  formatPrintTime,
  sliceModel,
  persistSliceJob,
};
