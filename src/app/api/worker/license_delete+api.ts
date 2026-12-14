import { handle as handlePOST } from "../../../floot/endpoints/worker/license_delete_POST";

export const POST = (request: Request) => handlePOST(request);
