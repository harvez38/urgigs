import { handle as handleGET } from "../../../floot/endpoints/payments/config_GET";

export const GET = (request: Request) => handleGET(request);
