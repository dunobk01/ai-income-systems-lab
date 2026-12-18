/** Browser flag: this device has signed in before, so a signed-out visit is a returning member. */
export const RETURNING_MEMBER_KEY = "ails:returning-member";

/** Same-site path only; anything else (external URL, protocol-relative, auth pages) is dropped. */
export function safeRedirectPath(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return undefined;
  const path = value.split(/[?#]/)[0] ?? "";
  if (path === "/login" || path === "/signup") return undefined;
  return value;
}

export function isCoursePath(pathname: string): boolean {
  return pathname === "/course" || pathname.startsWith("/course/");
}

/**
 * Where a signed-out visitor to a members page goes: a new visitor opening the
 * course or a lesson is invited to create a free account; everyone else logs in.
 */
export function signedOutDestination(pathname: string, hasSignedInBefore: boolean): "/signup" | "/login" {
  return isCoursePath(pathname) && !hasSignedInBefore ? "/signup" : "/login";
}
