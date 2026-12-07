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
const mkdirAsync = promisify(fs.mkdir);

// OrcaSlicer binary path
const ORCA_SLICER_PATH =
  process.platform === "win32"
    ? "C:\\Program Files\\OrcaSlicer\\orca-slicer.exe"
    : "orca-slicer"; // Linux will use xvfb-run wrapper

const PROFILES_DIR = path.join(__dirname, "../../profiles");
const TEMP_DIR = path.join(__dirname, "../../temp");
const STORAGE_DIR = path.join(__dirname, "../../storage/sliced");

// Ensure directories exist
async function ensureDirectories() {
  await mkdirAsync(TEMP_DIR, { recursive: true });
  await mkdirAsync(path.join(TEMP_DIR, "uploads"), { recursive: true });
  await mkdirAsync(STORAGE_DIR, { recursive: true });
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

function getMachineProfile(preset) {
  return MACHINE_PROFILE_MAP[preset] || DEFAULT_MACHINE_PROFILE;
}

/**
 * Slice a 3D model using OrcaSlicer CLI
 */
async function sliceModel(params) {
  const { modelPath, material, preset, infillDensity, infillPattern, color, userId } =
    params;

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

  // Override infill settings
  processConfig.sparse_infill_pattern = PATTERN_MAP[infillPattern] || "gyroid";
  processConfig.sparse_infill_density = `${infillDensity}%`;

  await writeFileAsync(
    tempProcessProfile,
    JSON.stringify(processConfig, null, 2),
  );

  // Output paths
  const output3mfPath = path.join(TEMP_DIR, `${jobId}.gcode.3mf`);
  const logPath = path.join(TEMP_DIR, `${jobId}.log`);

  // Build OrcaSlicer command (no --datadir needed, profiles are standalone)
  const args = [
    "--debug",
    "2",
    "--logfile",
    logPath,
    "--load-settings",
    `${machineProfile};${tempProcessProfile}`,
    "--load-filaments",
    filamentProfile,
    "--arrange",
    "1",
    "--slice",
    "0",
    "--export-3mf",
    output3mfPath,
    modelPath,
  ];

  console.log("Running OrcaSlicer:", ORCA_SLICER_PATH, args.join(" "));

  try {
    // Run OrcaSlicer CLI
    const { stdout, stderr } = await execFileAsync(ORCA_SLICER_PATH, args, {
      timeout: 120000, // 2 minutes timeout
      windowsHide: true,
    });

    console.log("OrcaSlicer stdout:", stdout);
    if (stderr) console.log("OrcaSlicer stderr:", stderr);

    // Check if output file exists
    if (!fs.existsSync(output3mfPath)) {
      throw new Error("Slicing failed: output file not created");
    }

    // Extract 3MF and parse metadata
    const zip = new AdmZip(output3mfPath);
    const sliceInfoEntry = zip.getEntry("Metadata/slice_info.config");
    const gcodeEntry = zip.getEntry("Metadata/plate_1.gcode");

    if (!sliceInfoEntry || !gcodeEntry) {
      throw new Error("Required metadata not found in 3MF output");
    }

    const sliceInfoContent = sliceInfoEntry.getData().toString("utf8");
    const gcodeContent = gcodeEntry.getData().toString("utf8");

    // Extract print time (in seconds from prediction)
    const predictionMatch = sliceInfoContent.match(
      /key="prediction"\s+value="([^"]+)"/,
    );
    const printTimeSeconds = predictionMatch
      ? parseInt(predictionMatch[1], 10)
      : 0;

    // Extract filament volume from gcode comments
    const volumeMatch = gcodeContent.match(
      /;\s*filament used \[cm3\]\s*=\s*([\d.]+)/,
    );
    const filamentVolumeCm3 = volumeMatch ? parseFloat(volumeMatch[1]) : 0;

    // Calculate weight from volume (PLA density = 1.24 g/cm³, PETG = 1.27 g/cm³)
    // Use material-specific density
    const densityMap = {
      "PLA Plus": 1.24,
      PETG: 1.27,
    };
    const density = densityMap[material] || 1.24;
    const weightGram = filamentVolumeCm3 * density;

    // Extract layer count
    const layerMatch = gcodeContent.match(/;\s*total layer number:\s*(\d+)/);
    const layerCount = layerMatch ? parseInt(layerMatch[1], 10) : 0;

    // Move output to permanent storage
    const finalPath = path.join(STORAGE_DIR, `${jobId}.gcode.3mf`);
    fs.renameSync(output3mfPath, finalPath);

    // Calculate price (Rp 450/gram only)
    const filamentCost = Math.ceil(weightGram * 450);
    const printTimeMinutes = Math.ceil(printTimeSeconds / 60);
    const finalPrice = filamentCost;

    // Format print time
    const hours = Math.floor(printTimeSeconds / 3600);
    const minutes = Math.floor((printTimeSeconds % 3600) / 60);
    const printTimeFormatted =
      hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    // Cleanup temp files
    try {
      await unlinkAsync(tempProcessProfile);
      await unlinkAsync(logPath);
      await unlinkAsync(modelPath); // Remove uploaded file
    } catch (err) {
      console.warn("Cleanup warning:", err.message);
    }

    // Save slice job to database
    try {
      await pool.query(
        `INSERT INTO slice_jobs (user_id, job_id, original_filename, output_filename, material, preset, infill, pattern, color, estimated_cost, estimated_time_minutes, estimated_time_seconds, estimated_time_formatted, filament_used, layer_count, file_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [params.userId, jobId, path.basename(params.modelPath), `${jobId}.gcode.3mf`, material, preset, infillDensity, infillPattern, color, finalPrice, printTimeMinutes, printTimeSeconds, printTimeFormatted, Math.round(weightGram * 100) / 100, layerCount, `/storage/sliced/${jobId}.gcode.3mf`]
      );
    } catch (dbErr) {
      console.warn('Failed to save slice job to DB:', dbErr.message);
    }

    return {
      jobId,
      weightGram: Math.round(weightGram * 100) / 100,
      layerCount,
      printTimeSeconds,
      printTimeFormatted,
      finalPrice,
      fileUrl: `/storage/sliced/${jobId}.gcode.3mf`,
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

    // Cleanup on error
    try {
      if (fs.existsSync(tempProcessProfile))
        await unlinkAsync(tempProcessProfile);
      if (fs.existsSync(output3mfPath)) await unlinkAsync(output3mfPath);
      if (fs.existsSync(logPath)) await unlinkAsync(logPath);
      if (fs.existsSync(modelPath)) await unlinkAsync(modelPath);
    } catch (cleanupErr) {
      console.warn("Cleanup error:", cleanupErr.message);
    }

    // Throw enhanced error with log content
    const enhancedError = new Error(error.message + logContent);
    enhancedError.originalError = error;
    throw enhancedError;
  }
}

module.exports = { sliceModel };
