const AdmZip = require('adm-zip');
const path = require('path');

const latestFile = 'slice_1796213606951_fcx6sk4vl.gcode.3mf';
const filePath = path.join(__dirname, '../storage/sliced', latestFile);

console.log('Inspecting:', filePath);
console.log('\n=== SLICE_INFO.CONFIG ===\n');

const zip = new AdmZip(filePath);
const sliceInfoEntry = zip.getEntry('Metadata/slice_info.config');
if (sliceInfoEntry) {
  console.log(sliceInfoEntry.getData().toString('utf8'));
} else {
  console.log('NOT FOUND');
}

console.log('\n=== GCODE TIME COMMENTS ===\n');

const gcodeEntry = zip.getEntry('Metadata/plate_1.gcode');
if (gcodeEntry) {
  const content = gcodeEntry.getData().toString('utf8');
  const lines = content.split('\n');

  // Extract all time-related comments
  const timeLines = lines.filter(line => {
    const lower = line.toLowerCase();
    return lower.includes('time') || lower.includes('prediction') || lower.includes('estimated');
  });

  timeLines.forEach(line => console.log(line));
} else {
  console.log('NOT FOUND');
}
