import { getInstantStatus, INSTANT_FEE_LABEL } from "../../helpers/instantPay";
import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { OutputType } from "./instant_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    const user = await requireAccount(request, "worker");
    const { destinationId: _hidden, ...status } = await getInstantStatus(user.id);
    return { ...status, feeLabel: INSTANT_FEE_LABEL } satisfies OutputType;
  });
}