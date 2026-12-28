import { describe, expect, it } from "vitest";
import { inviteAdminSchema, updateAdminRoleSchema } from "./user";

describe("inviteAdminSchema", () => {
  it("normalizes email and validates role", () => {
    const parsed = inviteAdminSchema.safeParse({
      email: " Captain@BlackMamba.gg ",
      displayName: "ViperOne",
      role: "admin",
    });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.email).toBe("captain@blackmamba.gg");
  });

  it("rejects invalid email and unknown role", () => {
    const parsed = inviteAdminSchema.safeParse({
      email: "not-an-email",
      displayName: "A",
      role: "owner",
    });
    expect(parsed.success).toBe(false);
  });
});

describe("updateAdminRoleSchema", () => {
  it("rejects non-UUID userId", () => {
    const parsed = updateAdminRoleSchema.safeParse({
      userId: "123",
      role: "editor",
    });
    expect(parsed.success).toBe(false);
  });
});
