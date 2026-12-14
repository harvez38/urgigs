import { handle as handleGET } from "../../../floot/endpoints/profile/me_GET";

export const GET = (request: Request) => handleGET(request);
