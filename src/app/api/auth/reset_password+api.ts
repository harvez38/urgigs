import { handle as handlePOST } from "../../../floot/endpoints/auth/reset_password_POST";

export const POST = (request: Request) => handlePOST(request);
