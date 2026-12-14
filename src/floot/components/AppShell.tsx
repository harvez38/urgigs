import { ReactNode, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, ClipboardList, LogOut, PlusCircle, Search, User as UserIcon, Wallet } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { useAppMutation, useNotifications } from "../helpers/useAppData";
import { formatters } from "../helpers/formatters";
import { postMarkNotificationsRead } from "../endpoints/notifications/mark_read_POST.schema";
import { Button } from "./Button";
import { Logo } from "./Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./Sheet";
import { Skeleton } from "./Skeleton";
import styles from "./AppShell.module.css";

const NAV = {
  business: [
    { to: "/employer", label: "Shifts", icon: ClipboardList },
    { to: "/employer/post", label: "Post", icon: PlusCircle },
    { to: "/employer/discover", label: "Discover", icon: Search },
    { to: "/employer/profile", label: "Profile", icon: UserIcon },
  ],
  worker: [
    { to: "/worker", label: "Find Gigs", icon: Search },
    { to: "/worker/earnings", label: "Earnings", icon: Wallet },
    { to: "/worker/profile", label: "Profile", icon: UserIcon },
  ],
};

const ROLE_LABEL = { business: "Employer", worker: "Worker", admin: "Admin" } as const;

/** Page chrome for signed-in screens: header with notifications, content column and role tab bar. */
export function AppShell({ children }: { children: ReactNode }) {
  const { authState, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const notifications = useNotifications();
  const markRead = useAppMutation(() => postMarkNotificationsRead());

  const user = authState.type === "authenticated" ? authState.user : null;
  const area = user?.accountType === "business" || user?.accountType === "worker" ? user.accountType : null;
  const unread = notifications.data?.unreadCount ?? 0;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={`${styles.headerInner} ${area ? "" : styles.wide}`}>
          <Logo size="sm" />
          <div className={styles.headerRight}>
            <div className={styles.who}>
              <span className={styles.name}>{user?.displayName}</span>
              <span className={styles.role}>{user?.accountType ? ROLE_LABEL[user.accountType] : ""}</span>
            </div>
            <Button
              variant="ghost"
              size="icon-md"
              aria-label="Notifications"
              className={styles.bell}
              onClick={() => setDrawerOpen(true)}
            >
              <Bell size={18} />
              {unread > 0 && <span className={styles.badge}>{unread > 99 ? "99+" : unread}</span>}
            </Button>
            <Button variant="ghost" size="icon-md" aria-label="Log out" onClick={handleLogout}>
              <LogOut size={18} />
            </Button>
          </div>
        </div>
      </header>

      <main className={`${styles.main} ${area ? styles.withNav : styles.wide}`}>{children}</main>

      {area && (
        <nav className={styles.nav}>
          <div className={styles.navInner}>
            {NAV[area].map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`${styles.navItem} ${location.pathname === to ? styles.active : ""}`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="right" className={styles.drawer}>
          <SheetHeader>
            <SheetTitle>Notifications</SheetTitle>
          </SheetHeader>
          {unread > 0 && (
            <Button
              variant="link"
              size="sm"
              className={styles.markRead}
              disabled={markRead.isPending}
              onClick={() => markRead.mutate(undefined)}
            >
              Mark all as read
            </Button>
          )}
          <div className={styles.notifList}>
            {notifications.isFetching && !notifications.data ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className={styles.notifSkeleton} />)
            ) : notifications.data?.notifications.length ? (
              notifications.data.notifications.map((n) => (
                <div key={n.id} className={`${styles.notif} ${n.isRead ? "" : styles.unread}`}>
                  <p className={styles.notifText}>{n.message}</p>
                  <p className={styles.notifTime}>{formatters.timeAgo(n.createdAt)}</p>
                </div>
              ))
            ) : (
              <p className={styles.noNotifs}>No notifications yet</p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}