import api from './api.js';

const OBJECT_URL_LIFETIME_MS = 60_000;

/**
 * Payment proofs are stored as BYTEA rows behind an authenticated endpoint, so
 * the browser cannot load them with a plain <img src>. Fetch the bytes and hand
 * the browser an object URL instead.
 */
export async function openPaymentProof(invoiceId, { admin = false } = {}) {
  const path = admin
    ? `/invoices/admin/${invoiceId}/proof`
    : `/invoices/${invoiceId}/proof`;
  const response = await api.get(path, { responseType: 'blob' });
  const objectUrl = URL.createObjectURL(response.data);
  window.open(objectUrl, '_blank', 'noopener');
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_LIFETIME_MS);
}
