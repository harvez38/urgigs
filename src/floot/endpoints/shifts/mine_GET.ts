import { respond } from "../../helpers/respond";
import { requireAccount } from "../../helpers/requireAccount";
import { shiftViewQuery } from "../../helpers/shiftViewQuery";
import { OutputType } from "./mine_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const shifts = await shiftViewQuery()
      .where("shifts.workerId", "=", user.id)
      .where("shifts.status", "in", ["assigned", "in_progress"])
      .orderBy("shifts.startTime", "asc")
      .execute();
    return { shifts } satisfies OutputType;
  });
}