import { User } from "./User";

/** The landing page for a signed-in user, based on their side of the marketplace. */
export function homePathFor(user: Pick<User, "role" | "accountType">): string {
  if (user.role === "admin" || user.accountType === "admin") return "/admin";
  if (user.accountType === "business") return "/employer";
  return "/worker";
}