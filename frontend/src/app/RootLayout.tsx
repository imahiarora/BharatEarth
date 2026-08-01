import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { PageLoader } from "@/components/feedback/PageLoader";

/**
 * Every top-level route (the public landing page, the authenticated app shell) is lazy-loaded,
 * so both need a Suspense boundary above them. `AppShell` already provides one for its own
 * nested routes; this root layout provides the equivalent for routes that sit outside it. Error
 * handling is already covered app-wide by the root `ErrorBoundary` in `AppProviders`, so it isn't
 * duplicated here.
 */
export function RootLayout() {
  return (
    <Suspense fallback={<PageLoader label="Loading Bharat Earth" />}>
      <Outlet />
    </Suspense>
  );
}
