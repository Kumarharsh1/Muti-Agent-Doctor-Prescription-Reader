/** In-memory limits that protect the free Gemini quota. They reset when the server restarts. */
export function createLimiter({ daily, hourly, now = Date.now }) {
  let day = '';
  let used = 0;
  const visitors = new Map();
  return function take(ip) {
    const t = now();
    // Gemini's daily quota resets at midnight US Pacific time.
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(t);
    if (today !== day) { day = today; used = 0; visitors.clear(); }
    const recent = (visitors.get(ip) ?? []).filter((x) => t - x < 3_600_000);
    if (used >= daily) return 'This site has used all its free reports for today. Try the sample, or come back tomorrow.';
    if (recent.length >= hourly) return 'You have reached the hourly limit. Try again in an hour, or open the sample.';
    recent.push(t);
    visitors.set(ip, recent);
    used += 1;
    return null;
  };
}
