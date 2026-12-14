import { handle as handlePOST } from "../../../floot/endpoints/payments/setup_intent_POST";

export const POST = (request: Request) => handlePOST(request);
