const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  formatPrintTime,
  extractPrintTimeSeconds,
  parseSliceMetadata,
  parseGcodeStats,
} = require('./slicerService');

test('formats print time as hours and minutes', () => {
  assert.equal(formatPrintTime(11880), '3 jam 18 menit');
  assert.equal(formatPrintTime(45), '1 menit');
});

test('extracts the exact prediction seconds from OrcaSlicer metadata', () => {
  const metadata = '<config><option key="prediction" value="11880"/></config>';

  assert.equal(extractPrintTimeSeconds(metadata), 11880);
});

test('extracts prediction when OrcaSlicer writes a decimal value', () => {
  const metadata = '<config><option key="prediction" value="11880.75"/></config>';

  assert.equal(extractPrintTimeSeconds(metadata), 11880.75);
});

test('rejects metadata without a positive prediction', () => {
  assert.throws(
    () => extractPrintTimeSeconds('<config><option key="prediction" value="0"/></config>'),
    /estimasi waktu printing/i,
  );
});

test('sums the prediction across every plate in the metadata', () => {
  const metadata = `<config>
    <plate><metadata key="prediction" value="34288"/><metadata key="weight" value="86.31"/></plate>
    <plate><metadata key="prediction" value="34288.5"/><metadata key="weight" value="86.31"/></plate>
  </config>`;

  assert.deepEqual(parseSliceMetadata(metadata), { printTimeSeconds: 68576.5, plateCount: 2 });
});

test('reports a single plate when the metadata has one plate block', () => {
  const metadata = '<config><plate><metadata key="prediction" value="2013"/></plate></config>';

  assert.deepEqual(parseSliceMetadata(metadata), { printTimeSeconds: 2013, plateCount: 1 });
});

test('ignores header items that are not predictions', () => {
  const metadata = `<config>
    <header><header_item key="OrcaSlicer-Version" value="2.5.3"/></header>
    <plate><metadata key="prediction" value="60"/></plate>
  </config>`;

  assert.deepEqual(parseSliceMetadata(metadata), { printTimeSeconds: 60, plateCount: 1 });
});

test('sums filament volume and layers across every plate gcode', () => {
  const plate1 = '; filament used [cm3] = 68.50\n; total layer number: 10\n';
  const plate2 = '; filament used [cm3] = 12.25\n; total layer number: 4\n';

  assert.deepEqual(parseGcodeStats([plate1, plate2]), {
    filamentVolumeCm3: 80.75,
    layerCount: 14,
  });
});
