type NavigationHandler = (path: string) => void;
type RedirectListener = () => void;

export type NavigationMatchItem = {
  href: string;
  items?: readonly NavigationMatchItem[];
};

/**
 * Active-state matching for nested detail routes (`/partner/hotels/123` is
 * active for `/partner/hotels`). Placeholder links (`#`) are never active.
 */
export const isNavigationPathActive = (
  pathname: string,
  href: string
): boolean => {
  if (!href || href === "#") return false;

  return pathname === href || pathname.startsWith(`${href}/`);
};

export const isNavigationItemActive = (
  pathname: string,
  item: NavigationMatchItem
): boolean =>
  isNavigationPathActive(pathname, item.href) ||
  (item.items?.some((child) => isNavigationItemActive(pathname, child)) ??
    false);

export type NavigateOptions = {
  /**
   * Load the destination as a new document instead of using the App Router.
   *
   * Required for `/404`: Next.js reserves that page path and always answers it
   * with HTTP 404. The client router treats a non-2xx RSC response as an MPA
   * navigation, so a `router.replace("/404")` produces an RSC request *and* a
   * full document request. Going straight to the document avoids the duplicate
   * request.
   */
  replaceDocument?: boolean;
};

let navigationHandler: NavigationHandler | null = null;

// The path the app is currently redirecting to because the session expired
// (401) or access was denied (403). It is exposed as an external store so the
// root provider can hide the current page before the navigation completes.
let redirectPath: string | null = null;

// Incremented whenever a pending redirect is replaced or completed, so a
// document navigation scheduled for an obsolete target cannot fire later.
let redirectGeneration = 0;

const LOGIN_PATH = "/login";

const redirectListeners = new Set<RedirectListener>();

const notifyRedirectListeners = () => {
  redirectListeners.forEach((listener) => listener());
};

export const subscribeToRedirect = (listener: RedirectListener) => {
  redirectListeners.add(listener);

  return () => {
    redirectListeners.delete(listener);
  };
};

export const getRedirectPath = (): string | null => redirectPath;

// No redirect can be pending during server rendering, so the server snapshot
// is always `null`. This keeps hydration consistent.
export const getServerRedirectPath = (): null => null;

/**
 * Registers the Next.js router (via `NavigationProvider`). Returns a cleanup
 * function so a re-mounted provider does not leave a stale handler behind.
 */
export const registerNavigationHandler = (
  handler: NavigationHandler | null
): (() => void) => {
  navigationHandler = handler;

  return () => {
    if (navigationHandler === handler) {
      navigationHandler = null;
    }
  };
};

export const clearRedirect = () => {
  // Cancel any document navigation that was scheduled for the old target.
  redirectGeneration += 1;

  if (redirectPath === null) return;

  redirectPath = null;
  notifyRedirectListeners();
};

/**
 * Called by the destination page once it has actually rendered. Clearing the
 * overlay here - instead of on every pathname change - guarantees the user
 * never sees the page that triggered the redirect again while the destination
 * is still streaming.
 */
export const completeNavigation = clearRedirect;

/**
 * Central redirect entry point used by the Axios interceptors.
 *
 * - Runs once per target: concurrent 401/403 responses cannot schedule
 *   duplicate navigations.
 * - Uses the App Router handler when available (soft navigation). A document
 *   navigation is used for `/404` (see `NavigateOptions.replaceDocument`).
 * - The `window.location.replace` fallback only runs if the provider is not
 *   mounted yet, e.g. for a failure during the very first client render.
 */
export const navigateTo = (
  path: string,
  options: NavigateOptions = {}
) => {
  if (typeof window === "undefined") return;

  // Already on the target page (e.g. a late 403 response after the redirect
  // finished). Do not schedule another navigation.
  if (window.location.pathname === path) return;

  // A session expiry always wins over a forbidden page, whichever response
  // arrives first. Without this, a concurrent 403 could replace the /login
  // redirect with /404 while the login navigation is still in flight.
  if (redirectPath === LOGIN_PATH && path !== LOGIN_PATH) return;

  // A redirect to this exact page is already in flight.
  if (redirectPath === path) return;

  redirectPath = path;
  notifyRedirectListeners();

  const generation = ++redirectGeneration;

  if (options.replaceDocument) {
    const performNavigation = () => {
      if (generation !== redirectGeneration) return;
      if (getRedirectPath() !== path) return;

      window.location.replace(path);
    };

    // Wait for two frames so React can commit and paint the full-screen
    // overlay before the old document starts unloading. A timer covers
    // background tabs, where requestAnimationFrame may not run.
    const fallbackTimer = setTimeout(performNavigation, 100);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        clearTimeout(fallbackTimer);
        performNavigation();
      });
    });

    return;
  }

  if (navigationHandler) {
    navigationHandler(path);
    return;
  }

  window.location.replace(path);
};
