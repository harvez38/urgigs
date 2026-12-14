import { handle as handlePOST } from "../../../floot/endpoints/worker/background_check_POST";

export const POST = (request: Request) => handlePOST(request);
