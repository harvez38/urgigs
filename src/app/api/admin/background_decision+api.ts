import { handle as handlePOST } from "../../../floot/endpoints/admin/background_decision_POST";

export const POST = (request: Request) => handlePOST(request);
