import { describe, expect, it } from "vitest";
import { safeRedirectPath, signedOutDestination } from "@/lib/auth-redirect";

describe("signed-out visitors to members pages", () => {
  it("sends a new visitor who opens a lesson link to free sign-up", () => {
    expect(signedOutDestination("/course/foundations/what-is-a-system", false)).toBe("/signup");
    expect(signedOutDestination("/course", false)).toBe("/signup");
  });

  it("sends a returning member who opens a lesson link to log-in", () => {
    expect(signedOutDestination("/course/foundations/what-is-a-system", true)).toBe("/login");
  });

  it("keeps log-in for other members pages", () => {
    expect(signedOutDestination("/dashboard", false)).toBe("/login");
    expect(signedOutDestination("/courses-extra", false)).toBe("/login");
  });
});

describe("the page kept through sign-up", () => {
  it("keeps the lesson path", () => {
    expect(safeRedirectPath("/course/foundations/what-is-a-system")).toBe("/course/foundations/what-is-a-system");
  });

  it("drops anything that is not a page on this site", () => {
    expect(safeRedirectPath("https://evil.example/course")).toBeUndefined();
    expect(safeRedirectPath("//evil.example")).toBeUndefined();
    expect(safeRedirectPath("/\\evil.example")).toBeUndefined();
    expect(safeRedirectPath(undefined)).toBeUndefined();
  });

  it("never loops back to the sign-in pages", () => {
    expect(safeRedirectPath("/login")).toBeUndefined();
    expect(safeRedirectPath("/signup?redirect=/course")).toBeUndefined();
  });
});
