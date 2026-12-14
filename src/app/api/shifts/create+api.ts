import { handle as handlePOST } from "../../../floot/endpoints/shifts/create_POST";

export const POST = (request: Request) => handlePOST(request);
