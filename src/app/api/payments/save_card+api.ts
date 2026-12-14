import { handle as handlePOST } from "../../../floot/endpoints/payments/save_card_POST";

export const POST = (request: Request) => handlePOST(request);
