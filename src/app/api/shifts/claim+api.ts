import { handle as handlePOST } from "../../../floot/endpoints/shifts/claim_POST";

export const POST = (request: Request) => handlePOST(request);
