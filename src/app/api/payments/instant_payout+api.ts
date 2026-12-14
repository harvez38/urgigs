import { handle as handlePOST } from "../../../floot/endpoints/payments/instant_payout_POST";

export const POST = (request: Request) => handlePOST(request);
