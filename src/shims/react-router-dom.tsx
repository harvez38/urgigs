// Small stand-in for the parts of react-router-dom the Floot pages use,
// built on Expo Router so every page keeps its own URL.
import React, { useEffect, useMemo } from "react";
import { router, usePathname, useGlobalSearchParams } from "expo-router";

type To = string | { pathname?: string; search?: string; hash?: string };
type NavOpts = { replace?: boolean; state?: unknown };

function toHref(to: To): string {
  if (typeof to === "string") return to;
  return `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`;
}

function go(href: string, replace?: boolean) {
  if (/^https?:\/\//.test(href)) {
    if (replace) window.location.replace(href);
    else window.location.assign(href);
    return;
  }
  if (replace) router.replace(href as never);
  else router.push(href as never);
}

export function useNavigate() {
  return (to: To | number, opts?: NavOpts) => {
    if (typeof to === "number") {
      if (to < 0 && router.canGoBack()) router.back();
      else if (typeof window !== "undefined") window.history.go(to);
      return;
    }
    go(toHref(to), opts?.replace);
  };
}

function currentSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

export function useLocation() {
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const search = useMemo(() => currentSearch(), [pathname, params]);
  return {
    pathname,
    search,
    hash: typeof window === "undefined" ? "" : window.location.hash,
    state: null as unknown,
    key: "default",
  };
}

type ParamsInit = URLSearchParams | Record<string, string> | string;

export function useSearchParams(): [
  URLSearchParams,
  (next: ParamsInit | ((prev: URLSearchParams) => ParamsInit), opts?: NavOpts) => void,
] {
  const { pathname, search } = useLocation();
  const current = useMemo(() => new URLSearchParams(search), [search]);
  const set = (next: ParamsInit | ((prev: URLSearchParams) => ParamsInit), opts?: NavOpts) => {
    const value = typeof next === "function" ? next(new URLSearchParams(currentSearch())) : next;
    const qs = new URLSearchParams(value as Record<string, string>).toString();
    go(`${pathname}${qs ? `?${qs}` : ""}`, opts?.replace);
  };
  return [current, set];
}

type AnchorProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "style" | "children"> & {
  to: To;
  replace?: boolean;
  state?: unknown;
};

function isModified(e: React.MouseEvent) {
  return e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.button !== 0;
}

export const Link = React.forwardRef<
  HTMLAnchorElement,
  AnchorProps & { className?: string; style?: React.CSSProperties; children?: React.ReactNode }
>(({ to, replace, state: _state, onClick, target, ...rest }, ref) => {
  const href = toHref(to);
  return (
    <a
      ref={ref}
      href={href}
      target={target}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || isModified(e) || (target && target !== "_self")) return;
        if (/^(https?:|mailto:|tel:)/.test(href)) return;
        e.preventDefault();
        go(href, replace);
      }}
    />
  );
});
Link.displayName = "Link";

type NavState = { isActive: boolean; isPending: boolean };

export const NavLink = React.forwardRef<
  HTMLAnchorElement,
  AnchorProps & {
    end?: boolean;
    className?: string | ((s: NavState) => string);
    style?: React.CSSProperties | ((s: NavState) => React.CSSProperties);
    children?: React.ReactNode | ((s: NavState) => React.ReactNode);
  }
>(({ className, style, children, end, ...props }, ref) => {
  const pathname = usePathname();
  const target = toHref(props.to).split("?")[0];
  const isActive = end || target === "/" ? pathname === target : pathname === target || pathname.startsWith(`${target}/`);
  const s = { isActive, isPending: false };
  return (
    <Link
      ref={ref}
      {...props}
      aria-current={isActive ? "page" : undefined}
      className={typeof className === "function" ? className(s) : className}
      style={typeof style === "function" ? style(s) : style}
    >
      {typeof children === "function" ? children(s) : children}
    </Link>
  );
});
NavLink.displayName = "NavLink";

export function Navigate({ to, replace }: { to: To; replace?: boolean; state?: unknown }) {
  useEffect(() => {
    go(toHref(to), replace);
  }, [toHref(to), replace]);
  return null;
}
