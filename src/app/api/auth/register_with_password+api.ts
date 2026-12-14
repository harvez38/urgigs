import { handle as handlePOST } from "../../../floot/endpoints/auth/register_with_password_POST";

export const POST = (request: Request) => handlePOST(request);
