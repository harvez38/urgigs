import { handle as handlePOST } from "../../../floot/endpoints/notifications/mark_read_POST";

export const POST = (request: Request) => handlePOST(request);
