import { checkStaleness } from '../validators/index.js';
import type { Clock, ProviderError, ProviderResult, QuoteSource } from '../types/index.js';

export interface ResilienceOptions {
  /** Per-provider timeout. */
  timeoutMs: number;
  /** Quotes older than this are rejected and the next provider is tried. */
  maxAgeMs: number;
  now?: Clock;
}

type Fetcher<T> = (signal: AbortSignal) => Promise<ProviderResult<T>>;

async function withTimeout<T>(
  fetcher: Fetcher<T>,
  provider: string,
  timeoutMs: number,
): Promise<ProviderResult<T>> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<ProviderResult<T>>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve({
        ok: false,
        errors: [{ code: 'timeout', provider, message: `No response within ${timeoutMs} ms.` }],
      });
    }, timeoutMs);
  });
  try {
    return await Promise.race([fetcher(controller.signal), timeout]);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown provider failure.';
    return { ok: false, errors: [{ code: 'unavailable', provider, message }] };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tries each source in order until one returns a valid, fresh quote. Outages, timeouts,
 * invalid responses and stale data all fall through to the next source; if none succeeds,
 * every error is returned so the caller can explain why no price is available.
 */
export async function firstFreshQuote<T extends { asOf: string; source: QuoteSource }>(
  sources: readonly { provider: string; fetch: Fetcher<T> }[],
  options: ResilienceOptions,
): Promise<ProviderResult<T>> {
  const now = options.now ?? (() => new Date());
  const errors: ProviderError[] = [];
  for (const source of sources) {
    const result = await withTimeout(source.fetch, source.provider, options.timeoutMs);
    if (!result.ok) {
      errors.push(...result.errors);
      continue;
    }
    const stale = checkStaleness(result.value, options.maxAgeMs, now);
    if (stale) {
      errors.push(stale);
      continue;
    }
    return result;
  }
  return { ok: false, errors };
}
