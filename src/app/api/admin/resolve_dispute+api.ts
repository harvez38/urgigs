import { handle as handlePOST } from "../../../floot/endpoints/admin/resolve_dispute_POST";

export const POST = (request: Request) => handlePOST(request);
