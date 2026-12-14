import { handle as handlePOST } from "../../../floot/endpoints/auth/request_password_reset_POST";

export const POST = (request: Request) => handlePOST(request);
