const multer = require('multer');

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

/**
 * Translate an upload failure into the JSON the client can display.
 *
 * Multer aborts before the route handler runs, so without this the browser
 * would receive Express's default HTML 500 for a plain "too many files".
 * Returns null for anything that is not a client-side upload problem, so
 * genuine server faults still surface as 500s.
 */
function describeUploadError(error) {
  if (!error) return null;

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_UNEXPECTED_FILE' || error.code === 'LIMIT_FILE_COUNT') {
      return {
        status: 400,
        message: `Maksimal ${MAX_MODELS} model per satu kali slicing`,
      };
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
      return {
        status: 400,
        message: 'Ukuran file maksimal 100 MB per model',
      };
    }
    return null;
  }

  if (error.message === 'Only .STL and .3MF files allowed') {
    return {
      status: 400,
      message: 'Hanya file .STL dan .3MF yang diperbolehkan',
    };
  }

  return null;
}

module.exports = { MAX_MODELS, normalizeUploads, describeUploadError };
