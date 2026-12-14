/** Display formatting shared across UrGigs screens. */
export const formatters = {
  money: (n: number, digits = 0) =>
    `$${n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`,
  day: (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
  longDay: (d: Date) =>
    d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
  time: (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  /** 6.25 -> "6h 15m", 8 -> "8h", 0.5 -> "30m" */
  hours: (h: number) => {
    const total = Math.round(h * 60);
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return hh && mm ? `${hh}h ${mm}m` : hh ? `${hh}h` : `${mm}m`;
  },
  timeAgo: (d: Date) => {
    const minutes = Math.floor((Date.now() - d.getTime()) / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  },
  /** "★★★★☆" — rounds to the nearest whole star and clamps to 0-5. */
  stars: (rating: number) => {
    const full = Math.min(5, Math.max(0, Math.round(rating)));
    return "★".repeat(full) + "☆".repeat(5 - full);
  },
};