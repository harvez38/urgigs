import { handle as handlePOST } from "../../../floot/endpoints/shifts/pay_review_POST";

export const POST = (request: Request) => handlePOST(request);
