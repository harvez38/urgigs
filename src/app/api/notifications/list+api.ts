import { handle as handleGET } from "../../../floot/endpoints/notifications/list_GET";

export const GET = (request: Request) => handleGET(request);
