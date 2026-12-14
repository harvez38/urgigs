import { handle as handlePOST } from "../../../floot/endpoints/payments/payout_status_POST";

export const POST = (request: Request) => handlePOST(request);
