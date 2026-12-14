import { handle as handleGET } from "../../../floot/endpoints/admin/visitors_GET";

export const GET = (request: Request) => handleGET(request);
