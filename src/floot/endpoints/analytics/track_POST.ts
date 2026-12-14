import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { readInput } from "../../helpers/readInput";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./track_POST.schema";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom/i;

/** Turns a referrer URL / utm_source into a friendly source name. */
function sourceOf(referrer: string | undefined, utm: string | undefined, ownHost: string) {
  if (utm) return utm.toLowerCase().trim();
  if (!referrer) return "direct";
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "other";
  }
  if (!host || host === ownHost || host.endsWith("urgigs.com") || host.endsWith("floot.app")) return "direct";
  const known: [RegExp, string][] = [
    [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "facebook"],
    [/(^|\.)instagram\.com$/, "instagram"],
    [/(^|\.)google\./, "google"],
    [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
    [/(^|\.)tiktok\.com$/, "tiktok"],
    [/(^|\.)craigslist\.org$/, "craigslist"],
    [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "x / twitter"],
    [/(^|\.)linkedin\.com$/, "linkedin"],
    [/(^|\.)indeed\.com$/, "indeed"],
    [/(^|\.)nextdoor\.com$/, "nextdoor"],
    [/(^|\.)bing\.com$/, "bing"],
    [/mail\.|outlook\.|gmail/, "email"],
  ];
  return known.find(([re]) => re.test(host))?.[1] ?? host;
}

function deviceOf(ua: string) {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "phone";
  return "computer";
}

export async function handle(request: Request) {
  return respond(async () => {
    const ua = request.headers.get("user-agent") ?? "";
    if (BOT.test(ua)) return { ok: true } satisfies OutputType;
    const input = await readInput(request, schema);

    let userId: number | null = null;
    try {
      userId = (await getServerUserSession(request)).user.id;
    } catch {
      // Signed-out visitor
    }

    const ownHost = new URL(request.url).hostname.replace(/^www\./, "");
    await db
      .insertInto("pageViews")
      .values({
        visitorId: input.visitorId,
        userId,
        path: input.path.split("?")[0] || "/",
        referrer: input.referrer || null,
        source: sourceOf(input.referrer, input.utmSource, ownHost),
        device: deviceOf(ua),
      })
      .execute();
    return { ok: true } satisfies OutputType;
  });
}