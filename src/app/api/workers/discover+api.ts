import { handle as handleGET } from "../../../floot/endpoints/workers/discover_GET";

export const GET = (request: Request) => handleGET(request);
