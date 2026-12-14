import { sql } from "kysely";
import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./visitors_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { days } = await readInput(request, schema);
    const since = new Date(Date.now() - days * 86_400_000);

    // Leave out every browser an admin has used, so your own clicks don't count
    const views = () =>
      db
        .selectFrom("pageViews as v")
        .where("v.createdAt", ">=", since)
        .where((eb) =>
          eb.not(
            eb.exists(
              eb
                .selectFrom("pageViews as a")
                .innerJoin("users as au", "au.id", "a.userId")
                .select("a.id")
                .whereRef("a.visitorId", "=", "v.visitorId")
                .where((e) => e.or([e("au.role", "=", "admin"), e("au.accountType", "=", "admin")]))
            )
          )
        );

    const [totals, daily, sources, pages, devices, recent, signups] = await Promise.all([
      views()
        .select([
          sql<number>`count(distinct v.visitor_id)::int`.as("visitors"),
          sql<number>`count(*)::int`.as("pageViews"),
          sql<number>`count(distinct v.user_id)::int`.as("signedIn"),
        ])
        .executeTakeFirstOrThrow(),
      views()
        .select([
          sql<string>`to_char(v.created_at at time zone 'America/New_York', 'YYYY-MM-DD')`.as("date"),
          sql<number>`count(distinct v.visitor_id)::int`.as("visitors"),
          sql<number>`count(*)::int`.as("views"),
        ])
        .groupBy(sql`1`)
        .orderBy(sql`1`)
        .execute(),
      // Each visitor's source = where their first visit in the period came from
      db
        .selectFrom(
          views()
            .select(["v.visitorId", "v.source"])
            .distinctOn("v.visitorId")
            .orderBy("v.visitorId")
            .orderBy("v.createdAt", "asc")
            .as("firsts")
        )
        .select(["firsts.source", sql<number>`count(*)::int`.as("visitors")])
        .groupBy("firsts.source")
        .orderBy("visitors", "desc")
        .limit(15)
        .execute(),
      views()
        .select(["v.path", sql<number>`count(*)::int`.as("views")])
        .groupBy("v.path")
        .orderBy("views", "desc")
        .limit(15)
        .execute(),
      views()
        .select(["v.device", sql<number>`count(distinct v.visitor_id)::int`.as("visitors")])
        .groupBy("v.device")
        .orderBy("visitors", "desc")
        .execute(),
      views()
        .leftJoin("users as u", "u.id", "v.userId")
        .select(["v.visitorId", "u.displayName as name", "u.accountType", "v.path", "v.source", "v.device", "v.createdAt as at"])
        .orderBy("v.createdAt", "desc")
        .limit(60)
        .execute(),
      db
        .selectFrom("users")
        .select(sql<number>`count(*)::int`.as("n"))
        .where("createdAt", ">=", since)
        .where("role", "!=", "admin")
        .executeTakeFirstOrThrow(),
    ]);

    return {
      days,
      totals: { ...totals, signups: signups.n },
      daily,
      sources: sources.map((s) => ({ source: s.source ?? "direct", visitors: s.visitors })),
      pages,
      devices,
      recent,
    } satisfies OutputType;
  });
}