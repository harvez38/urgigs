import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { Button } from "./Button";

/** Full-width "Log out" button for the bottom of profile pages (the header also has a log-out icon). */
export function LogoutButton({ className }: { className?: string }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <Button
      variant="outline"
      className={className}
      style={{ width: "100%" }}
      onClick={async () => {
        await logout();
        navigate("/");
      }}
    >
      <LogOut size={16} /> Log out
    </Button>
  );
}