import { handle as handleGET } from "../../../floot/endpoints/payments/instant_GET";

export const GET = (request: Request) => handleGET(request);
