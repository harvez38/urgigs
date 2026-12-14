import { handle as handlePOST } from "../../../floot/endpoints/analytics/track_POST";

export const POST = (request: Request) => handlePOST(request);
