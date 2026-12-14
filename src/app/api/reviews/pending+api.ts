import { handle as handleGET } from "../../../floot/endpoints/reviews/pending_GET";

export const GET = (request: Request) => handleGET(request);
