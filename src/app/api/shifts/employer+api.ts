import { handle as handleGET } from "../../../floot/endpoints/shifts/employer_GET";

export const GET = (request: Request) => handleGET(request);
