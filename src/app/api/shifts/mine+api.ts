import { handle as handleGET } from "../../../floot/endpoints/shifts/mine_GET";

export const GET = (request: Request) => handleGET(request);
