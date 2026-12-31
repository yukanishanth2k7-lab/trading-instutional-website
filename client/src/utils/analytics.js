/**
 * Data-minimised measurement adapter — DISABLED BY DEFAULT.
 *
 * CookiePolicyPage discloses that no third-party analytics or marketing cookies
 * are active. This adapter sends zero network requests and logs nothing unless
 * a caller explicitly registers an authorised sink via `setMeasurementSink()`.
 *
 * Only non-PII categorical fields are allowed (pageId, faqId, ctaPlacement,
 * channel, errorCode). Personal data, messages, budgets, emails, phone numbers,
 * and credentials are stripped unconditionally.
 */
const ALLOWED_EVENT_FIELDS = new Set([
  'pageId',
  'faqId',
  'ctaPlacement',
  'channel',
  'errorCode',
]);

let customSink = null;

export function setMeasurementSink(sinkFn) {
  customSink = typeof sinkFn === 'function' ? sinkFn : null;
}

export function trackEvent(eventName, rawPayload = {}) {
  if (!customSink || typeof eventName !== 'string' || !eventName) return;
  const sanitized = {};
  for (const key of Object.keys(rawPayload)) {
    if (ALLOWED_EVENT_FIELDS.has(key) && typeof rawPayload[key] === 'string') {
      sanitized[key] = rawPayload[key].slice(0, 64);
    }
  }
  try {
    customSink({ event: eventName, ...sanitized });
  } catch {
    // Measurement failures must never break user flows
  }
}
