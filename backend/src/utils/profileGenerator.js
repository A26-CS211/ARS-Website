const PRINTER_PROFILES = {
  A1: {
    printer_model: 'Bambu Lab A1',
    printer_variant: 'A1',
    bed_shape: '0x0,256x0,256x256,0x256',
    max_print_height: '256',
    nozzle_diameter: '0.4',
    bed_temperature: '60',
    printable_area: '0x0,256x0,256x256,0x256',
    printable_height: '256',
  },
  P2S: {
    printer_model: 'Bambu Lab P1S',
    printer_variant: 'P1S',
    bed_shape: '0x0,256x0,256x256,0x256',
    max_print_height: '256',
    nozzle_diameter: '0.4',
    bed_temperature: '60',
    printable_area: '0x0,256x0,256x256,0x256',
    printable_height: '256',
  },
};

function generateProcessProfile(preset, infill, pattern) {
  // Extract layer height from preset (e.g., "0.20mm @A1" -> 0.20)
  const layerHeight = parseFloat(preset.match(/(\d+\.\d+)mm/)?.[1] || '0.2');

  return {
    layer_height: layerHeight,
    first_layer_height: layerHeight,
    sparse_infill_density: `${infill}%`,
    sparse_infill_pattern: pattern.toLowerCase(),
    wall_loops: 3,
    top_shell_layers: 4,
    bottom_shell_layers: 4,
    outer_wall_speed: 60,
    inner_wall_speed: 150,
    sparse_infill_speed: 150,
    top_surface_speed: 60,
    initial_layer_speed: 30,
    travel_speed: 300,
    enable_support: '0',
    support_type: 'normal',
    support_angle: 45,
    enable_prime_tower: '0',
  };
}

function generateFilamentProfile(material, color = 'Black') {
  const materialBase = material.split(' ')[0]; // "PLA Basic" -> "PLA"

  const materialSettings = {
    PLA: {
      nozzle_temperature: 220,
      hot_plate_temp: 60,
      filament_density: 1.24,
    },
    PETG: {
      nozzle_temperature: 250,
      hot_plate_temp: 80,
      filament_density: 1.27,
    },
    ABS: {
      nozzle_temperature: 270,
      hot_plate_temp: 100,
      filament_density: 1.04,
    },
    TPU: {
      nozzle_temperature: 230,
      hot_plate_temp: 50,
      filament_density: 1.21,
    },
  };

  const settings = materialSettings[materialBase] || materialSettings.PLA;

  return {
    filament_type: materialBase,
    nozzle_temperature: settings.nozzle_temperature,
    hot_plate_temp: settings.hot_plate_temp,
    filament_density: settings.filament_density,
    filament_colour: color,
    filament_diameter: '1.75',
  };
}

module.exports = {
  PRINTER_PROFILES,
  generateProcessProfile,
  generateFilamentProfile,
};
