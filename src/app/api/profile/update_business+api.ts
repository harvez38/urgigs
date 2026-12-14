import { handle as handlePOST } from "../../../floot/endpoints/profile/update_business_POST";

export const POST = (request: Request) => handlePOST(request);
