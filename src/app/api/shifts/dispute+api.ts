import { handle as handlePOST } from "../../../floot/endpoints/shifts/dispute_POST";

export const POST = (request: Request) => handlePOST(request);
