const HOUR = 60 * 60 * 1000;

/** How often one visitor may do what costs money, in one hour. */
const DEFAULTS = { QUESTIONS_PER_HOUR: 30, UPLOADS_PER_HOUR: 20 };
type Limit = keyof typeof DEFAULTS;

/** When each visitor did it, during the last hour. A restart of the server forgets it. */
const times = new Map<string, number[]>();

function mostOf(limit: Limit): number {
  const setting = Number(process.env[limit] || DEFAULTS[limit]);
  // A typing mistake in the settings must not remove the limit
  return Number.isInteger(setting) && setting >= 0 ? setting : DEFAULTS[limit];
}

/**
 * Counts one more use, or says after how many seconds the visitor may come back.
 * The network address is used, because a visitor can delete the cookie and start again.
 */
export function takeTurn(
  limit: Limit,
  request: Request,
  uses = 1,
): number | undefined {
  const now = Date.now();
  for (const [key, all] of times) {
    const recent = all.filter((time) => now - time < HOUR);
    if (recent.length) times.set(key, recent);
    else times.delete(key);
  }

  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  const key = `${limit} ${address || 'unknown'}`;
  const used = times.get(key) ?? [];
  if (used.length + uses > mostOf(limit)) {
    return Math.ceil(((used[0] ?? now) + HOUR - now) / 1000);
  }
  times.set(key, [...used, ...Array<number>(uses).fill(now)]);
}

export const tooMany = (seconds: number) =>
  Response.json(
    { error: 'You have reached the limit. Please come back later.' },
    { status: 429, headers: { 'Retry-After': String(seconds) } },
  );
