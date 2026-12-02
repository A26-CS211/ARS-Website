const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

const tempDir = path.join(__dirname, '../temp');
const profilesDir = path.join(__dirname, '../profiles');

// 3MF files to process
const files = [
  {
    path: path.join(tempDir, 'valid_A1_PLA.3mf'),
    machineName: 'ARS_A1',
    filamentName: 'ARS_PLA_Plus_2'
  },
  {
    path: path.join(tempDir, 'valid_P2S_PETG.3mf'),
    machineName: 'ARS_P2S',
    filamentName: 'ARS_PETG'
  }
];

// Process profiles configuration
const processProfiles = [
  { name: 'ARS_0.08mm_High_Quality', layer_height: '0.08' },
  { name: 'ARS_0.12mm_High_Quality', layer_height: '0.12' },
  { name: 'ARS_0.16mm_Standard', layer_height: '0.16' },
  { name: 'ARS_0.16mm_High_Quality', layer_height: '0.16' },
  { name: 'ARS_0.20mm_Standard', layer_height: '0.20' },
  { name: 'ARS_0.20mm_High_Quality', layer_height: '0.20' },
  { name: 'ARS_0.24mm_Standard', layer_height: '0.24' }
];

function cleanProfile(profile) {
  const cleaned = { ...profile };
  delete cleaned.inherits;
  delete cleaned.compatible_printers;
  return cleaned;
}

function parseConfig(configText) {
  const lines = configText.split('\n');
  const profiles = { machine: [], filament: [], process: [] };
  let currentProfile = null;
  let currentType = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Start of a profile section
    if (trimmed.startsWith('[print:') || trimmed.startsWith('[printer:') || trimmed.startsWith('[filament:')) {
      if (currentProfile) {
        profiles[currentType].push(currentProfile);
      }

      if (trimmed.startsWith('[print:')) {
        currentType = 'process';
        currentProfile = { name: trimmed.match(/\[print:(.*?)\]/)[1] };
      } else if (trimmed.startsWith('[printer:')) {
        currentType = 'machine';
        currentProfile = { name: trimmed.match(/\[printer:(.*?)\]/)[1] };
      } else if (trimmed.startsWith('[filament:')) {
        currentType = 'filament';
        currentProfile = { name: trimmed.match(/\[filament:(.*?)\]/)[1] };
      }
    } else if (trimmed && !trimmed.startsWith('#') && currentProfile) {
      // Parse key = value
      const match = trimmed.match(/^([^=]+?)\s*=\s*(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        currentProfile[key] = value;
      }
    }
  }

  // Push last profile
  if (currentProfile) {
    profiles[currentType].push(currentProfile);
  }

  return profiles;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function extractProfiles() {
  ensureDir(path.join(profilesDir, 'machine'));
  ensureDir(path.join(profilesDir, 'filament'));
  ensureDir(path.join(profilesDir, 'process'));

  let baseProcessProfile = null;

  files.forEach((file, index) => {
    console.log(`Processing ${file.path}...`);

    const zip = new AdmZip(file.path);
    const configEntry = zip.getEntry('Metadata/project_settings.config');

    if (!configEntry) {
      console.error(`No project_settings.config found in ${file.path}`);
      return;
    }

    const configText = configEntry.getData().toString('utf8');
    const profiles = parseConfig(configText);

    // Extract machine profile
    if (profiles.machine.length > 0) {
      const machine = cleanProfile(profiles.machine[0]);
      machine.type = 'machine';
      machine.name = file.machineName;
      machine.printable_area = ['0x0', '256x0', '256x256', '0x256'];
      machine.printable_height = '256';

      const machinePath = path.join(profilesDir, 'machine', `${file.machineName}.json`);
      fs.writeFileSync(machinePath, JSON.stringify(machine, null, 2));
      console.log(`  ✓ Wrote ${machinePath}`);
    }

    // Extract filament profile
    if (profiles.filament.length > 0) {
      const filament = cleanProfile(profiles.filament[0]);
      filament.type = 'filament';
      filament.name = file.filamentName;

      const filamentPath = path.join(profilesDir, 'filament', `${file.filamentName}.json`);
      fs.writeFileSync(filamentPath, JSON.stringify(filament, null, 2));
      console.log(`  ✓ Wrote ${filamentPath}`);
    }

    // Extract base process profile (use first file's process as template)
    if (index === 0 && profiles.process.length > 0) {
      baseProcessProfile = cleanProfile(profiles.process[0]);
      baseProcessProfile.type = 'process';
    }
  });

  // Create 7 process profiles with different layer heights
  if (baseProcessProfile) {
    processProfiles.forEach(config => {
      const process = { ...baseProcessProfile };
      process.name = config.name;
      process.layer_height = config.layer_height;
      process.initial_layer_print_height = config.layer_height;

      const processPath = path.join(profilesDir, 'process', `${config.name}.json`);
      fs.writeFileSync(processPath, JSON.stringify(process, null, 2));
      console.log(`  ✓ Wrote ${processPath}`);
    });
  }

  // Delete 3MF files
  files.forEach(file => {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
      console.log(`  ✓ Deleted ${file.path}`);
    }
  });

  console.log('\n✓ Profile extraction complete');
}

try {
  extractProfiles();
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
