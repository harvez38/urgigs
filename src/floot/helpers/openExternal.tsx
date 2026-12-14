/**
 * Opens an external page (Stripe onboarding, dashboards) in a new tab. Call `prepare` synchronously
 * inside the click handler so browsers don't block the popup, then `go(url)` once the URL is known.
 */
export function openExternal() {
  const win = window.open("", "_blank");
  return {
    go: (url: string) => {
      if (win && !win.closed) win.location.href = url;
      else window.open(url, "_blank");
    },
    cancel: () => win?.close(),
  };
}