import { requireAccount } from "../../helpers/requireAccount";
import { respond } from "../../helpers/respond";
import { stripeConfig } from "../../helpers/stripeConfig";
import { OutputType } from "./config_GET.schema";

export async function handle(request: Request) {
  return respond(async () => {
    await requireAccount(request);
    const config = stripeConfig();
    return {
      publishableKey: config.enabled ? config.publishableKey : null,
      mode: config.mode,
    } satisfies OutputType;
  });
}