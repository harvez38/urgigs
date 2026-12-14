import { handle as handleGET } from "../../../floot/endpoints/settings/categories_GET";

export const GET = (request: Request) => handleGET(request);
