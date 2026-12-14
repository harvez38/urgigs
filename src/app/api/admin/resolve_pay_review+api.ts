import { handle as handlePOST } from "../../../floot/endpoints/admin/resolve_pay_review_POST";

export const POST = (request: Request) => handlePOST(request);
