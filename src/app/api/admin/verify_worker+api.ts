import { handle as handlePOST } from "../../../floot/endpoints/admin/verify_worker_POST";

export const POST = (request: Request) => handlePOST(request);
