// Pembatas percobaan sederhana di memori proses.
// Catatan: di hosting serverless tiap instance punya memori sendiri, jadi ini
// hanya lapisan pengaman tambahan, bukan jaminan mutlak.
const attempts = new Map<string, number[]>();

const prune = (key: string, windowMs: number, now: number) => {
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length === 0) {
    attempts.delete(key);
  } else {
    attempts.set(key, recent);
  }

  return recent;
};

export const isRateLimited = (
  key: string,
  max: number,
  windowMs: number,
  now = Date.now(),
) => prune(key, windowMs, now).length >= max;

export const recordAttempt = (key: string, windowMs: number, now = Date.now()) => {
  const recent = prune(key, windowMs, now);
  recent.push(now);
  attempts.set(key, recent);

  // jaga agar Map tidak membengkak
  if (attempts.size > 5000) {
    for (const k of attempts.keys()) {
      prune(k, windowMs, now);
      if (attempts.size <= 4000) break;
    }
  }
};

export const resetRateLimit = (key: string) => {
  attempts.delete(key);
};
