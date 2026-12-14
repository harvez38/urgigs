import { handle as handlePOST } from "../../../floot/endpoints/admin/category_toggle_POST";

export const POST = (request: Request) => handlePOST(request);
