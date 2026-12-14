import { db } from "../../helpers/db";
import { respond } from "../../helpers/respond";
import { requireAccount } from "../../helpers/requireAccount";
import { shiftViewQuery } from "../../helpers/shiftViewQuery";
import { collapseOpenSpots, spotCounts } from "../../helpers/shiftSpots";
import { stillClaimable } from "../../helpers/claimable";
import { OutputType } from "./open_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const open = await shiftViewQuery()
      .where("shifts.status", "=", "open")
      .where(stillClaimable)
      .orderBy("shifts.startTime", "asc")
      .orderBy("shifts.id", "asc")
      .limit(500)
      .execute();
    const groupIds = [...new Set(open.map((s) => s.groupId))];
    if (groupIds.length === 0) return { shifts: [] } satisfies OutputType;

    const groupRows = await db
      .selectFrom("shifts")
      .select(["groupId", "status", "workerId"])
      .where("groupId", "in", groupIds)
      .execute();
    // Hide postings where this worker already holds a spot
    const mine = new Set(
      groupRows.filter((r) => r.workerId === user.id && r.status !== "cancelled").map((r) => r.groupId)
    );
    const shifts = collapseOpenSpots(
      open.filter((s) => !mine.has(s.groupId)),
      spotCounts(groupRows)
    ).slice(0, 200);
    return { shifts } satisfies OutputType;
  });
}