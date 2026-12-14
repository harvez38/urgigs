/**
 * Best-effort GPS fix for check-in. Resolves null if location is denied, unavailable, or takes too long.
 * The browser's own `timeout` doesn't start until the permission prompt is answered, so a hard cap
 * guarantees check-in never hangs on an ignored or dismissed prompt.
 */
export function getCurrentLocation(maxWaitMs = 10_000): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    let done = false;
    const finish = (value: { lat: number; lng: number } | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), maxWaitMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => finish({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => finish(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 }
    );
  });
}
