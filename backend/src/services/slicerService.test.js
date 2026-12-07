const { test } = require('node:test');
const assert = require('node:assert/strict');
const { formatPrintTime, extractPrintTimeSeconds } = require('./slicerService');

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
