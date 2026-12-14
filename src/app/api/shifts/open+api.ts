import { handle as handleGET } from "../../../floot/endpoints/shifts/open_GET";

export const GET = (request: Request) => handleGET(request);
