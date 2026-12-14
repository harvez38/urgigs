import { handle as handleGET } from "../../../floot/endpoints/admin/overview_GET";

export const GET = (request: Request) => handleGET(request);
