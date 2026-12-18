import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const RouterContext = createContext(null);

function normalizePath(path) {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path.slice(0, -1) : path;
}

export function toRxSlug(id) {
  return encodeURIComponent(String(id || "").replace(/\s+/g, ""));
}

export function sameRxId(a, b) {
  const norm = (v) => decodeURIComponent(String(v || "")).replace(/\s+/g, "").toLowerCase();
  return norm(a) === norm(b);
}

export function RouterProvider({ children }) {
  const getHashPathname = () => {
    const hash = window.location.hash.replace(/^#/, "");
    return normalizePath(hash || "/");
  };

  const [pathname, setPathname] = useState(() => {
    const currentPath = getHashPathname();
    return currentPath === "/" ? "/dashboard" : currentPath;
  });

  useEffect(() => {
    if (!window.location.hash || window.location.hash === "#/") {
      window.history.replaceState(null, "", "#/dashboard");
      setPathname("/dashboard");
    }
    const onRouteChange = () => {
      const nextPath = getHashPathname();
      setPathname(nextPath === "/" ? "/dashboard" : nextPath);
    };
    window.addEventListener("hashchange", onRouteChange);
    window.addEventListener("popstate", onRouteChange);
    return () => {
      window.removeEventListener("hashchange", onRouteChange);
      window.removeEventListener("popstate", onRouteChange);
    };
  }, []);

  const navigate = useCallback((to, options = {}) => {
    if (typeof to === "number") {
      window.history.go(to);
      return;
    }
    const nextPath = normalizePath(to);
    if (nextPath === normalizePath(getHashPathname())) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (options.replace) {
      window.history.replaceState(null, "", `#${nextPath}`);
    } else {
      window.history.pushState(null, "", `#${nextPath}`);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used inside RouterProvider");
  return ctx;
}
