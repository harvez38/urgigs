import { handle as handleGET } from "../../../floot/endpoints/worker/earnings_GET";

export const GET = (request: Request) => handleGET(request);
