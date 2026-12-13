const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const AdmZip = require('adm-zip');
const {
  formatPrintTime,
  extractPrintTimeSeconds,
  parseSliceMetadata,
  parseGcodeStats,
  buildSlicerArgs,
  archiveModelInputs,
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

test('passes every model path to a single slicer run', () => {
  const args = buildSlicerArgs({
    machineProfile: 'machine.json',
    processProfile: 'process.json',
    filamentProfile: 'filament.json',
    outputPath: 'out.3mf',
    logPath: 'run.log',
    modelPaths: ['a.stl', 'b.stl', 'c.3mf'],
  });

  assert.deepEqual(args.slice(-3), ['a.stl', 'b.stl', 'c.3mf']);
  assert.equal(args[args.indexOf('--arrange') + 1], '1');
  assert.equal(args[args.indexOf('--load-settings') + 1], 'machine.json;process.json');
  assert.equal(args[args.indexOf('--export-3mf') + 1], 'out.3mf');
});

test('archives same-named models as separate entries', () => {
  const dirA = fs.mkdtempSync(path.join(os.tmpdir(), 'slice-a-'));
  const dirB = fs.mkdtempSync(path.join(os.tmpdir(), 'slice-b-'));
  const a = path.join(dirA, 'part.stl');
  const b = path.join(dirB, 'part.stl');
  fs.writeFileSync(a, 'solid a');
  fs.writeFileSync(b, 'solid b');

  const buffer = archiveModelInputs([
    { path: a, originalFilename: 'part.stl' },
    { path: b, originalFilename: 'part.stl' },
  ]);

  const names = new AdmZip(buffer).getEntries().map((entry) => entry.entryName).sort();
  assert.deepEqual(names, ['part.stl', 'part_2.stl']);
});
