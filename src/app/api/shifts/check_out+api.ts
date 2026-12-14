import { handle as handlePOST } from "../../../floot/endpoints/shifts/check_out_POST";

export const POST = (request: Request) => handlePOST(request);
