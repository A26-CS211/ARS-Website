const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

const TEMP_DIR = __dirname;
const PROFILES_DIR = path.join(__dirname, '../profiles');

function parseConfig(configText) {
  const configs = { machine: null, filament: null, process: null };

  const lines = configText.split('\n');
  let currentType = null;
  let currentConfig = {};

  for (let line of lines) {
    line = line.trim();

    // Detect section start
    if (line.startsWith('[')) {
      // Save previous config
      if (currentType && Object.keys(currentConfig).length > 0) {
        configs[currentType] = { ...currentConfig };
      }

      // Start new section
      if (line.includes('printer:')) {
        currentType = 'machine';
        currentConfig = {};
      } else if (line.includes('filament:')) {
        currentType = 'filament';
        currentConfig = {};
      } else if (line.includes('print:')) {
        currentType = 'process';
        currentConfig = {};
      }
      continue;
    }

    // Parse key-value pairs
    if (line.includes('=') && currentType) {
      const eqIndex = line.indexOf('=');
      const key = line.substring(0, eqIndex).trim();
      let value = line.substring(eqIndex + 1).trim();

      // Handle arrays
      if (value.includes(';')) {
        value = value.split(';').map(v => v.trim()).filter(v => v);
      }

      currentConfig[key] = value;
    }
  }

  // Save last config
  if (currentType && Object.keys(currentConfig).length > 0) {
    configs[currentType] = { ...currentConfig };
  }

  return configs;
}

function cleanConfig(config) {
  const cleaned = { ...config };
  delete cleaned.inherits;
  delete cleaned.compatible_printers;
  delete cleaned.compatible_printers_condition;
  delete cleaned.compatible_prints;
  delete cleaned.compatible_prints_condition;
  return cleaned;
}

async function extractProfiles() {
  console.log('Starting profile extraction...\n');

  const a1File = path.join(TEMP_DIR, 'valid_A1_PLA.3mf');
  const p2sFile = path.join(TEMP_DIR, 'valid_P2S_PETG.3mf');

  if (!fs.existsSync(a1File)) {
    throw new Error(`A1 file not found: ${a1File}`);
  }
  if (!fs.existsSync(p2sFile)) {
    throw new Error(`P2S file not found: ${p2sFile}`);
  }

  // Extract A1 PLA profiles
  console.log('Reading valid_A1_PLA.3mf...');
  const zipA1 = new AdmZip(a1File);
  const configEntryA1 = zipA1.getEntry('Metadata/project_settings.config');

  if (!configEntryA1) {
    throw new Error('project_settings.config not found in A1 3MF');
  }

  const configTextA1 = configEntryA1.getData().toString('utf8');
  const configsA1 = parseConfig(configTextA1);

  console.log('A1 configs found:', Object.keys(configsA1).filter(k => configsA1[k]));

  // Extract P2S PETG profiles
  console.log('\nReading valid_P2S_PETG.3mf...');
  const zipP2S = new AdmZip(p2sFile);
  const configEntryP2S = zipP2S.getEntry('Metadata/project_settings.config');

  if (!configEntryP2S) {
    throw new Error('project_settings.config not found in P2S 3MF');
  }

  const configTextP2S = configEntryP2S.getData().toString('utf8');
  const configsP2S = parseConfig(configTextP2S);

  console.log('P2S configs found:', Object.keys(configsP2S).filter(k => configsP2S[k]));

  const profilesWritten = [];

  // Write machine profiles
  if (configsA1.machine) {
    const machineA1 = cleanConfig(configsA1.machine);
    machineA1.type = 'machine';
    machineA1.name = 'ARS_A1';
    machineA1.from = 'User';
    machineA1.printable_area = ['0x0', '256x0', '256x256', '0x256'];
    machineA1.printable_height = '256';

    const a1Path = path.join(PROFILES_DIR, 'machine/ARS_A1.json');
    fs.writeFileSync(a1Path, JSON.stringify(machineA1, null, 2));
    console.log(`\n✓ Wrote ${a1Path}`);
    profilesWritten.push(a1Path);
  }

  if (configsP2S.machine) {
    const machineP2S = cleanConfig(configsP2S.machine);
    machineP2S.type = 'machine';
    machineP2S.name = 'ARS_P2S';
    machineP2S.from = 'User';
    machineP2S.printable_area = ['0x0', '256x0', '256x256', '0x256'];
    machineP2S.printable_height = '256';

    const p2sPath = path.join(PROFILES_DIR, 'machine/ARS_P2S.json');
    fs.writeFileSync(p2sPath, JSON.stringify(machineP2S, null, 2));
    console.log(`✓ Wrote ${p2sPath}`);
    profilesWritten.push(p2sPath);
  }

  // Write filament profiles
  if (configsA1.filament) {
    const filamentPLA = cleanConfig(configsA1.filament);
    filamentPLA.type = 'filament';
    filamentPLA.name = 'ARS_PLA_Plus_2';
    filamentPLA.from = 'User';

    const plaPath = path.join(PROFILES_DIR, 'filament/ARS_PLA_Plus_2.json');
    fs.writeFileSync(plaPath, JSON.stringify(filamentPLA, null, 2));
    console.log(`✓ Wrote ${plaPath}`);
    profilesWritten.push(plaPath);
  }

  if (configsP2S.filament) {
    const filamentPETG = cleanConfig(configsP2S.filament);
    filamentPETG.type = 'filament';
    filamentPETG.name = 'ARS_PETG';
    filamentPETG.from = 'User';

    const petgPath = path.join(PROFILES_DIR, 'filament/ARS_PETG.json');
    fs.writeFileSync(petgPath, JSON.stringify(filamentPETG, null, 2));
    console.log(`✓ Wrote ${petgPath}`);
    profilesWritten.push(petgPath);
  }

  // Write process profiles with varying layer heights
  const processPresets = [
    { name: 'ARS_0.08mm_High_Quality', layer_height: '0.08' },
    { name: 'ARS_0.12mm_High_Quality', layer_height: '0.12' },
    { name: 'ARS_0.16mm_Standard', layer_height: '0.16' },
    { name: 'ARS_0.16mm_High_Quality', layer_height: '0.16' },
    { name: 'ARS_0.20mm_Standard', layer_height: '0.20' },
    { name: 'ARS_0.20mm_High_Quality', layer_height: '0.20' },
    { name: 'ARS_0.24mm_Standard', layer_height: '0.24' }
  ];

  if (configsA1.process) {
    const baseProcess = cleanConfig(configsA1.process);
    baseProcess.type = 'process';
    baseProcess.from = 'User';

    for (const preset of processPresets) {
      const processConfig = { ...baseProcess };
      processConfig.name = preset.name;
      processConfig.layer_height = preset.layer_height;
      processConfig.initial_layer_print_height = preset.layer_height;

      const processPath = path.join(PROFILES_DIR, `process/${preset.name}.json`);
      fs.writeFileSync(processPath, JSON.stringify(processConfig, null, 2));
      console.log(`✓ Wrote ${processPath}`);
      profilesWritten.push(processPath);
    }
  }

  console.log(`\n✓ Total profiles written: ${profilesWritten.length}`);

  // Verify all profiles exist and are valid JSON
  console.log('\nVerifying profiles...');
  for (const profilePath of profilesWritten) {
    if (!fs.existsSync(profilePath)) {
      throw new Error(`Profile not found after write: ${profilePath}`);
    }

    const content = fs.readFileSync(profilePath, 'utf8');
    JSON.parse(content); // Will throw if invalid
    console.log(`✓ Verified ${path.basename(profilePath)}`);
  }

  // Only delete source files after successful verification
  console.log('\n✓ All profiles verified. Deleting source 3MF files...');
  fs.unlinkSync(a1File);
  fs.unlinkSync(p2sFile);
  console.log('✓ Cleanup complete');

  console.log('\n=== Extraction successful ===');
  console.log(`${profilesWritten.length} profiles updated with factory Bambu Lab parameters`);
}

extractProfiles().catch(err => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
