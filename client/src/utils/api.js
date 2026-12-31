import { SITE_FACTS } from '../data/siteFacts';

const REQUEST_TIMEOUT_MS = 12_000;

/**
 * Shared Formspree POST helper with timeout, rate-limit (429), validation (4xx),
 * server error (5xx), and network error handling.
 * - Never returns fake success on failure or offline state.
 * - Preserves caller inputs so users can safely retry or use fallback email/WhatsApp.
 */
async function postToFormspree(payload, successMessage) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : null;

  try {
    const res = await fetch(SITE_FACTS.formspreeEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      return {
        success: true,
        status: res.status,
        message: successMessage,
      };
    }

    if (res.status === 429) {
      return {
        success: false,
        status: 429,
        errorCode: 'rate_limit',
        error: `Too many requests right now. Please wait a moment and try again, or email ${SITE_FACTS.publicEmail}.`,
      };
    }

    if (res.status >= 500) {
      return {
        success: false,
        status: res.status,
        errorCode: 'server_error',
        error: `The form service is temporarily unavailable (${res.status}). Your message was kept—please retry or email ${SITE_FACTS.publicEmail}.`,
      };
    }

    const errMsg =
      Array.isArray(data.errors) && data.errors.length > 0
        ? data.errors.map((e) => e.message).join(', ')
        : data.error || 'Submission could not be accepted. Please verify your entries and retry.';

    return {
      success: false,
      status: res.status,
      errorCode: 'validation_error',
      error: errMsg,
    };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return {
        success: false,
        status: 0,
        errorCode: 'timeout',
        error: `Request timed out. Your details are still filled in—please retry or reach us at ${SITE_FACTS.publicEmail}.`,
      };
    }
    return {
      success: false,
      status: 0,
      errorCode: 'network_error',
      error: `Network error while submitting. Your details are still filled in—please retry or email ${SITE_FACTS.publicEmail}.`,
    };
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
  }
}

export async function submitContact(data) {
  return postToFormspree(
    {
      ...data,
      formType: 'contact',
      _subject: `Qypulse Inquiry from ${data.name || data.email || 'Website Visitor'}`,
    },
    'Your inquiry was sent successfully.'
  );
}

export async function subscribeNewsletter(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return {
      success: false,
      errorCode: 'validation_error',
      error: 'Please enter a valid email address.',
    };
  }

  return postToFormspree(
    {
      email: trimmed,
      formType: 'newsletter',
      _subject: `Qypulse Update Signup: ${trimmed}`,
    },
    'Request accepted. Thank you for subscribing to Qypulse updates.'
  );
}
