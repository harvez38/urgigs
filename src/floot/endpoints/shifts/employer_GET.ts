import { respond } from "../../helpers/respond";
import { requireAccount } from "../../helpers/requireAccount";
import { shiftViewQuery } from "../../helpers/shiftViewQuery";
import { collapseOpenSpots, spotCounts } from "../../helpers/shiftSpots";
import { OutputType } from "./employer_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "business");
    const rows = await shiftViewQuery()
      .where("shifts.postedBy", "=", user.id)
      .orderBy("shifts.startTime", "desc")
      .orderBy("shifts.id", "asc")
      .execute();
    // Open spots of one posting show as a single card ("2 of 4 spots filled"); each claimed spot shows on its own
    return { shifts: collapseOpenSpots(rows, spotCounts(rows)) } satisfies OutputType;
  });
}