const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeUploads, MAX_MODELS } = require('./uploadFiles');

test('collects every file sent under the files field', () => {
  const result = normalizeUploads({
    files: [{ originalname: 'a.stl' }, { originalname: 'b.stl' }],
  });

  assert.deepEqual(
    result.map((file) => file.originalname),
    ['a.stl', 'b.stl'],
  );
});

test('still accepts a single file sent under the legacy file field', () => {
  const result = normalizeUploads({ file: [{ originalname: 'a.stl' }] });

  assert.equal(result.length, 1);
  assert.equal(result[0].originalname, 'a.stl');
});

test('rejects a request that carries no upload', () => {
  assert.throws(() => normalizeUploads(undefined), /Tidak ada file yang diunggah/);
  assert.throws(() => normalizeUploads({}), /Tidak ada file yang diunggah/);
});

test('rejects more models than one slicing job allows', () => {
  const files = Array.from({ length: MAX_MODELS + 1 }, (_, index) => ({
    originalname: `model-${index}.stl`,
  }));

  assert.throws(
    () => normalizeUploads({ files }),
    /Maksimal 10 model per satu kali slicing/,
  );
});
