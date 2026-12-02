const AdmZip = require('adm-zip');
const fs = require('fs');
const path = require('path');

const TEMP_DIR = __dirname;
const PROFILES_DIR = path.join(__dirname, '../profiles');

function cleanConfig(config, type, name) {
  const cleaned = { ...config };

  // Remove inheritance/compatibility fields
  delete cleaned.inherits;
  delete cleaned.compatible_printers;
  delete cleaned.compatible_printers_condition;
  delete cleaned.compatible_prints;
  delete cleaned.compatible_prints_condition;

  // Add required metadata
  cleaned.type = type;
  cleaned.name = name;
  cleaned.from = 'User';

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

  // Extract A1 PLA config
  console.log('Reading valid_A1_PLA.3mf...');
  const zipA1 = new AdmZip(a1File);
  const configEntryA1 = zipA1.getEntry('Metadata/project_settings.config');

  if (!configEntryA1) {
    throw new Error('project_settings.config not found in A1 3MF');
  }

  const configA1 = JSON.parse(configEntryA1.getData().toString('utf8'));
  console.log('✓ A1 config parsed');

  // Extract P2S PETG config
  console.log('Reading valid_P2S_PETG.3mf...');
  const zipP2S = new AdmZip(p2sFile);
  const configEntryP2S = zipP2S.getEntry('Metadata/project_settings.config');

  if (!configEntryP2S) {
    throw new Error('project_settings.config not found in P2S 3MF');
  }

  const configP2S = JSON.parse(configEntryP2S.getData().toString('utf8'));
  console.log('✓ P2S config parsed\n');

  const profilesWritten = [];

  // Machine profiles - extract printer-specific settings
  const machineA1 = cleanConfig({
    printer_model: configA1.printer_model || 'Bambu Lab A1',
    printer_variant: configA1.printer_variant || '0.4',
    printable_area: ['0x0', '256x0', '256x256', '0x256'],
    printable_height: '256',
    nozzle_diameter: configA1.nozzle_diameter || ['0.4'],
    bed_temperature: configA1.bed_temperature_initial_layer_single || ['60'],
    max_layer_height: configA1.max_layer_height || ['0.28'],
    min_layer_height: configA1.min_layer_height || ['0.08']
  }, 'machine', 'ARS_A1');

  const a1Path = path.join(PROFILES_DIR, 'machine/ARS_A1.json');
  fs.writeFileSync(a1Path, JSON.stringify(machineA1, null, 2));
  console.log(`✓ Wrote ${path.relative(PROFILES_DIR, a1Path)}`);
  profilesWritten.push(a1Path);

  const machineP2S = cleanConfig({
    printer_model: configP2S.printer_model || 'Bambu Lab P2S',
    printer_variant: configP2S.printer_variant || '0.4',
    printable_area: ['0x0', '256x0', '256x256', '0x256'],
    printable_height: '256',
    nozzle_diameter: configP2S.nozzle_diameter || ['0.4'],
    bed_temperature: configP2S.bed_temperature_initial_layer_single || ['60'],
    max_layer_height: configP2S.max_layer_height || ['0.28'],
    min_layer_height: configP2S.min_layer_height || ['0.08']
  }, 'machine', 'ARS_P2S');

  const p2sPath = path.join(PROFILES_DIR, 'machine/ARS_P2S.json');
  fs.writeFileSync(p2sPath, JSON.stringify(machineP2S, null, 2));
  console.log(`✓ Wrote ${path.relative(PROFILES_DIR, p2sPath)}`);
  profilesWritten.push(p2sPath);

  // Filament profiles - extract material-specific settings
  const filamentPLA = cleanConfig({
    filament_type: configA1.filament_type || ['PLA'],
    nozzle_temperature_initial_layer: configA1.nozzle_temperature_initial_layer,
    nozzle_temperature: configA1.nozzle_temperature,
    hot_plate_temp_initial_layer: configA1.hot_plate_temp_initial_layer,
    hot_plate_temp: configA1.hot_plate_temp,
    cool_plate_temp_initial_layer: configA1.cool_plate_temp_initial_layer,
    cool_plate_temp: configA1.cool_plate_temp,
    filament_density: configA1.filament_density || ['1.24'],
    filament_flow_ratio: configA1.filament_flow_ratio || ['1'],
    fan_cooling_layer_time: configA1.fan_cooling_layer_time,
    fan_max_speed: configA1.fan_max_speed,
    fan_min_speed: configA1.fan_min_speed,
    slow_down_layer_time: configA1.slow_down_layer_time
  }, 'filament', 'ARS_PLA_Plus_2');

  const plaPath = path.join(PROFILES_DIR, 'filament/ARS_PLA_Plus_2.json');
  fs.writeFileSync(plaPath, JSON.stringify(filamentPLA, null, 2));
  console.log(`✓ Wrote ${path.relative(PROFILES_DIR, plaPath)}`);
  profilesWritten.push(plaPath);

  const filamentPETG = cleanConfig({
    filament_type: configP2S.filament_type || ['PETG'],
    nozzle_temperature_initial_layer: configP2S.nozzle_temperature_initial_layer,
    nozzle_temperature: configP2S.nozzle_temperature,
    hot_plate_temp_initial_layer: configP2S.hot_plate_temp_initial_layer,
    hot_plate_temp: configP2S.hot_plate_temp,
    cool_plate_temp_initial_layer: configP2S.cool_plate_temp_initial_layer,
    cool_plate_temp: configP2S.cool_plate_temp,
    filament_density: configP2S.filament_density || ['1.27'],
    filament_flow_ratio: configP2S.filament_flow_ratio || ['1'],
    fan_cooling_layer_time: configP2S.fan_cooling_layer_time,
    fan_max_speed: configP2S.fan_max_speed,
    fan_min_speed: configP2S.fan_min_speed,
    slow_down_layer_time: configP2S.slow_down_layer_time
  }, 'filament', 'ARS_PETG');

  const petgPath = path.join(PROFILES_DIR, 'filament/ARS_PETG.json');
  fs.writeFileSync(petgPath, JSON.stringify(filamentPETG, null, 2));
  console.log(`✓ Wrote ${path.relative(PROFILES_DIR, petgPath)}`);
  profilesWritten.push(petgPath);

  // Process profiles - extract speed/acceleration settings
  const baseProcess = {
    // Speed settings
    outer_wall_speed: configA1.outer_wall_speed,
    inner_wall_speed: configA1.inner_wall_speed,
    sparse_infill_speed: configA1.sparse_infill_speed,
    internal_solid_infill_speed: configA1.internal_solid_infill_speed,
    top_surface_speed: configA1.top_surface_speed,
    gap_infill_speed: configA1.gap_infill_speed,
    travel_speed: configA1.travel_speed,
    travel_speed_z: configA1.travel_speed_z,
    initial_layer_speed: configA1.initial_layer_speed,
    initial_layer_infill_speed: configA1.initial_layer_infill_speed,
    initial_layer_travel_speed: configA1.initial_layer_travel_speed,

    // Acceleration settings
    default_acceleration: configA1.default_acceleration,
    outer_wall_acceleration: configA1.outer_wall_acceleration,
    inner_wall_acceleration: configA1.inner_wall_acceleration,
    sparse_infill_acceleration: configA1.sparse_infill_acceleration,
    internal_solid_infill_acceleration: configA1.internal_solid_infill_acceleration,
    top_surface_acceleration: configA1.top_surface_acceleration,
    travel_acceleration: configA1.travel_acceleration,
    initial_layer_acceleration: configA1.initial_layer_acceleration,

    // Line width settings
    line_width: configA1.line_width,
    outer_wall_line_width: configA1.outer_wall_line_width,
    inner_wall_line_width: configA1.inner_wall_line_width,
    sparse_infill_line_width: configA1.sparse_infill_line_width,
    internal_solid_infill_line_width: configA1.internal_solid_infill_line_width,
    top_surface_line_width: configA1.top_surface_line_width,
    initial_layer_line_width: configA1.initial_layer_line_width,

    // Wall settings
    wall_loops: configA1.wall_loops,
    wall_generator: configA1.wall_generator,

    // Infill settings
    sparse_infill_density: configA1.sparse_infill_density,
    sparse_infill_pattern: configA1.sparse_infill_pattern,

    // Shell settings
    top_shell_layers: configA1.top_shell_layers,
    bottom_shell_layers: configA1.bottom_shell_layers,

    // Other
    seam_position: configA1.seam_position,
    staggered_inner_seams: configA1.staggered_inner_seams
  };

  const processPresets = [
    { name: 'ARS_0.08mm_High_Quality', layer_height: '0.08' },
    { name: 'ARS_0.12mm_High_Quality', layer_height: '0.12' },
    { name: 'ARS_0.16mm_Standard', layer_height: '0.16' },
    { name: 'ARS_0.16mm_High_Quality', layer_height: '0.16' },
    { name: 'ARS_0.20mm_Standard', layer_height: '0.20' },
    { name: 'ARS_0.20mm_High_Quality', layer_height: '0.20' },
    { name: 'ARS_0.24mm_Standard', layer_height: '0.24' }
  ];

  for (const preset of processPresets) {
    const processConfig = cleanConfig({
      ...baseProcess,
      layer_height: preset.layer_height,
      initial_layer_print_height: preset.layer_height
    }, 'process', preset.name);

    const processPath = path.join(PROFILES_DIR, `process/${preset.name}.json`);
    fs.writeFileSync(processPath, JSON.stringify(processConfig, null, 2));
    console.log(`✓ Wrote ${path.relative(PROFILES_DIR, processPath)}`);
    profilesWritten.push(processPath);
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
  }
  console.log('✓ All profiles verified');

  // Only delete source files after successful verification
  console.log('\nDeleting source 3MF files...');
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
