import { ApiError } from "./ApiError";
import { getServerUserSession } from "./getServerUserSession";
import { User } from "./User";

type Area = "business" | "worker" | "admin";

/** Returns the signed-in user, or throws 401/403 if they are signed out or not in one of `areas`. */
export async function requireAccount(request: Request, ...areas: Area[]): Promise<User> {
  const { user } = await getServerUserSession(request);
  if (areas.length === 0) return user;

  const isAdmin = user.role === "admin" || user.accountType === "admin";
  const allowed = areas.some((area) =>
    area === "admin" ? isAdmin : user.accountType === area
  );
  if (!allowed) throw new ApiError(403, "You don't have access to this.");
  return user;
}