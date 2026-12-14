import { db } from "../../helpers/db";
import { readInput } from "../../helpers/readInput";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { schema, OutputType } from "./category_toggle_POST.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request, "admin");
    const { category, enabled } = await readInput(request, schema);
    if (enabled) {
      await db.deleteFrom("disabledCategories").where("category", "=", category).execute();
    } else {
      await db
        .insertInto("disabledCategories")
        .values({ category })
        .onConflict((oc) => oc.column("category").doNothing())
        .execute();
    }
    return { category, enabled } satisfies OutputType;
  });
}