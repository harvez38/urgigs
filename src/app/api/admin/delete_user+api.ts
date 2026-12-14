import { handle as handlePOST } from "../../../floot/endpoints/admin/delete_user_POST";

export const POST = (request: Request) => handlePOST(request);
