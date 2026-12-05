import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  console.log("middleware hit:", req.nextUrl.pathname, "userId:", userId);
  if (isProtectedRoute(req)) await auth.protect();
  // ← async + await
});

export const config = {
  // Only run Clerk where auth is needed. The public marketing pages (/, /privacy,
  // /terms, /disclaimer) skip the middleware, so first-time visitors don't get a
  // Clerk handshake redirect before the homepage loads (big LCP win).
  matcher: [
    "/dashboard(.*)",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/(api|trpc)(.*)",
  ],
};
