import { handle as handlePOST } from "../../../floot/endpoints/auth/login_with_password_POST";

export const POST = (request: Request) => handlePOST(request);
