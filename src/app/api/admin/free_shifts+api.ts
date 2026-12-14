import { handle as handlePOST } from "../../../floot/endpoints/admin/free_shifts_POST";

export const POST = (request: Request) => handlePOST(request);
