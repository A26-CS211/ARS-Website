const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const {
  generateProcessProfile,
  generateFilamentProfile,
  PRINTER_PROFILES,
} = require("../../utils/profileGenerator");

const BAMBU_STUDIO_PATH =
  process.env.BAMBU_STUDIO_PATH ||
  "C:\\Program Files\\Bambu Studio\\bambu-studio.exe";

async function sliceModel({
  filePath,
  filename,
  material,
  preset,
  infill,
  pattern,
  color,
}) {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now();
    const profileDir = path.join(
      "uploads",
      "temp",
      "profiles",
      timestamp.toString(),
    );
    const outputPath = path.join("uploads", "output", `${timestamp}.3mf`);

    // Create directories
    fs.mkdirSync(profileDir, { recursive: true });
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    // Determine printer from preset
    const printer =
      preset.includes("P1S") || preset.includes("P2S") ? "P2S" : "A1";

    // Generate profile files
    const machineProfile = PRINTER_PROFILES[printer];
    const processProfile = generateProcessProfile(preset, infill, pattern);
    const filamentProfile = generateFilamentProfile(material, color);

    const machineFile = path.join(profileDir, "machine.json");
    const processFile = path.join(profileDir, "process.json");
    const filamentFile = path.join(profileDir, "filament.json");

    fs.writeFileSync(machineFile, JSON.stringify(machineProfile, null, 2));
    fs.writeFileSync(processFile, JSON.stringify(processProfile, null, 2));
    fs.writeFileSync(filamentFile, JSON.stringify(filamentProfile, null, 2));

    console.log("Generated profiles:", {
      machineFile,
      processFile,
      filamentFile,
    });

    // Build CLI args
    const args = [
      path.resolve(filePath),
      "--load-settings",
      `${machineFile};${processFile}`,
      "--load-filaments",
      filamentFile,
      "--slice",
      "0",
      "--export-3mf",
      outputPath,
      "--orient",
      "1",
      "--arrange",
      "1",
      "--ensure-on-bed",
    ];

    console.log("Executing Bambu Studio CLI:", BAMBU_STUDIO_PATH);
    console.log("Args:", args.join(" "));

    const childProcess = spawn(BAMBU_STUDIO_PATH, args);

    let stdout = "";
    let stderr = "";

    childProcess.stdout.on("data", (data) => {
      const output = data.toString();
      stdout += output;
      console.log("STDOUT:", output);
    });

    childProcess.stderr.on("data", (data) => {
      const output = data.toString();
      stderr += output;
      console.error("STDERR:", output);
    });

    childProcess.on("close", (code) => {
      console.log("CLI exit code:", code);

      // Cleanup profiles
      try {
        fs.rmSync(profileDir, { recursive: true, force: true });
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error("Cleanup error:", err);
      }

      if (code !== 0) {
        return reject(
          new Error(
            `Bambu Studio CLI failed with exit code ${code}. Check BAMBU_STUDIO_PATH and profile settings.`,
          ),
        );
      }

      // Parse 3MF metadata (placeholder - actual parsing would use XML parser)
      const filamentGrams = 50 + Math.floor(infill * 1.2); // Placeholder
      const result = {
        success: true,
        fileUrl: `/uploads/output/${timestamp}.3mf`,
        estimatedTime: 120 + Math.floor(infill * 2.5), // Placeholder calculation
        filamentUsed: filamentGrams,
        layerCount: 500 + Math.floor(infill * 10), // Placeholder
        estimatedCost: filamentGrams * 450, // Rp 450 per gram
      };

      resolve(result);
    });

    childProcess.on("error", (err) => {
      console.error("Spawn error:", err);
      reject(new Error(`Failed to start Bambu Studio: ${err.message}`));
    });
  });
}

module.exports = { sliceModel };
