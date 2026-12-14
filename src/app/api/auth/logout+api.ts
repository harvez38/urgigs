import { handle as handlePOST } from "../../../floot/endpoints/auth/logout_POST";

export const POST = (request: Request) => handlePOST(request);
