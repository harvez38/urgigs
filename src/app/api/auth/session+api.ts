import { handle as handleGET } from "../../../floot/endpoints/auth/session_GET";

export const GET = (request: Request) => handleGET(request);
