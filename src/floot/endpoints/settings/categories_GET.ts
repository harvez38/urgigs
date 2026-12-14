import { categoryStatuses } from "../../helpers/categories";
import { respond } from "../../helpers/respond";
import { OutputType } from "./categories_GET.schema";

// Public (no sign-in): the landing page and guide also use it.
export async function handle(_request: Request) {
  return respond(async () => {
    const categories = await categoryStatuses();
    return {
      categories,
      licensedEnabled: categories.some((c) => c.licensed && c.enabled),
    } satisfies OutputType;
  });
}