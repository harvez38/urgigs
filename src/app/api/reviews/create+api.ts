import { handle as handlePOST } from "../../../floot/endpoints/reviews/create_POST";

export const POST = (request: Request) => handlePOST(request);
