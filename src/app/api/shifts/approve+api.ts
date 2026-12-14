import { handle as handlePOST } from "../../../floot/endpoints/shifts/approve_POST";

export const POST = (request: Request) => handlePOST(request);
