import { QuoteSubmissionPayload } from '@/src/types/configurator';

export interface QuoteSubmissionResult {
  success: boolean;
  referenceCode: string;
  submittedAt: string;
}

const QUOTE_STORAGE_KEY = 'formwork_quote_submissions_v1';

/**
 * Separated quotation submission handler.
 * Persists locally in this frontend phase and is structured for direct replacement
 * with an HTTP POST to a future manufacturing quotation API endpoint.
 */
export async function submitQuoteRequest(
  payload: QuoteSubmissionPayload
): Promise<QuoteSubmissionResult> {
  // Simulate brief async submission handoff
  await new Promise((resolve) => setTimeout(resolve, 260));

  try {
    const existingRaw = localStorage.getItem(QUOTE_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const entry = {
      ...payload,
      // Omit heavy base64 preview in localStorage history to avoid quota bloat
      previewDataUrl: payload.previewDataUrl ? '[captured-preview]' : null,
    };
    localStorage.setItem(
      QUOTE_STORAGE_KEY,
      JSON.stringify([entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 20))
    );
  } catch {
    // Continue even if localStorage is restricted
  }

  return {
    success: true,
    referenceCode: payload.referenceCode,
    submittedAt: payload.submittedAt,
  };
}
