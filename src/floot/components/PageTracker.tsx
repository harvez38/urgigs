import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { postTrackPageView } from "../endpoints/analytics/track_POST.schema";

const KEY = "urgigs_vid";

function visitorId() {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Private mode or storage blocked: count this tab as its own visitor
    return (window as unknown as { __urgigsVid?: string }).__urgigsVid ??= crypto.randomUUID();
  }
}

/** Records a page view on every route change (first-party, for the admin Visitors tab). */
export function PageTracker() {
  const location = useLocation();
  const first = useRef(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    // The external referrer only applies to the first page of the visit
    const referrer = first.current ? document.referrer || undefined : undefined;
    const utmSource = first.current ? params.get("utm_source") ?? undefined : undefined;
    first.current = false;
    postTrackPageView({ visitorId: visitorId(), path: location.pathname, referrer, utmSource }).catch(() => {
      // Analytics must never break the app
    });
  }, [location.pathname]);

  return null;
}