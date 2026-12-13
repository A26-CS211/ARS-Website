const MAX_MODELS = 10;

/**
 * Normalize a multer `upload.fields()` result into a flat list of files.
 *
 * `files` is the multi-model field; `file` is kept so the older single-model
 * client keeps working. Throws a 400-flavoured error when the request has
 * nothing to slice or asks for more models than one job handles.
 */
function normalizeUploads(filesMap) {
  const files = [...(filesMap?.files || []), ...(filesMap?.file || [])];

  if (files.length === 0) {
    const error = new Error("Tidak ada file yang diunggah");
    error.status = 400;
    throw error;
  }

  if (files.length > MAX_MODELS) {
    const error = new Error(
      `Maksimal ${MAX_MODELS} model per satu kali slicing`,
    );
    error.status = 400;
    throw error;
  }

  return files;
}

module.exports = { MAX_MODELS, normalizeUploads };
