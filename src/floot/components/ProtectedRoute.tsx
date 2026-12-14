import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../helpers/useAuth";
import { User } from "../helpers/User";
import { homePathFor } from "../helpers/homePathFor";
import { AuthLoadingState } from "./AuthLoadingState";

type Area = "business" | "worker" | "admin";

const canEnter = (user: User, area: Area) =>
  area === "admin"
    ? user.role === "admin" || user.accountType === "admin"
    : user.accountType === area;

// Do not use this in pageLayout directly; use the exported routes below.
// Users who belong to another area are sent to their own home instead of an error page.
const MakeAreaRoute: (area: Area) => React.FC<{ children: React.ReactNode }> =
  (area) =>
  ({ children }) => {
    const { authState } = useAuth();

    if (authState.type === "loading") {
      return <AuthLoadingState title="Authenticating" />;
    }

    if (authState.type === "unauthenticated") {
      return <Navigate to="/login" replace />;
    }

    if (!canEnter(authState.user, area)) {
      return <Navigate to={homePathFor(authState.user)} replace />;
    }

    return <>{children}</>;
  };

export const EmployerRoute = MakeAreaRoute("business");
export const WorkerRoute = MakeAreaRoute("worker");
export const AdminRoute = MakeAreaRoute("admin");