import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

function createAdminContext(): { ctx: TrpcContext } {
  const user = {
    id: 1,
    openId: "admin-user",
    email: "admin@a7astream.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("studio.register", () => {
  it("should successfully register a studio with valid data", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.studio.register({
      companyName: "Test Studio",
      contactPerson: "John Doe",
      email: "john@teststudio.com",
      studioSize: "11-50",
      contentFocus: "Documentary films and educational content",
    });

    expect(result).toEqual({ success: true });
  });

  it("should reject registration with missing required fields", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.studio.register({
        companyName: "",
        contactPerson: "John Doe",
        email: "john@teststudio.com",
        studioSize: "11-50",
        contentFocus: "Documentary films",
      })
    ).rejects.toThrow();
  });

  it("should reject registration with invalid email", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.studio.register({
        companyName: "Test Studio",
        contactPerson: "John Doe",
        email: "invalid-email",
        studioSize: "11-50",
        contentFocus: "Documentary films",
      })
    ).rejects.toThrow();
  });
});

describe("studio.list", () => {
  it("should allow admin users to list studios", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.studio.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should reject non-admin users from listing studios", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.studio.list()).rejects.toThrow("Please login");
  });
});

describe("nda.sign", () => {
  it("should successfully sign NDA with valid data", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.nda.sign({
      companyName: "Test Company",
      signerName: "Jane Smith",
      signerTitle: "CEO",
      email: "jane@testcompany.com",
      signatureData: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    });

    expect(result).toEqual({ success: true });
  });

  it("should reject NDA signing with missing signature", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.nda.sign({
        companyName: "Test Company",
        signerName: "Jane Smith",
        signerTitle: "CEO",
        email: "jane@testcompany.com",
        signatureData: "",
      })
    ).rejects.toThrow();
  });

  it("should reject NDA signing with invalid email", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.nda.sign({
        companyName: "Test Company",
        signerName: "Jane Smith",
        signerTitle: "CEO",
        email: "not-an-email",
        signatureData: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      })
    ).rejects.toThrow();
  });
});

describe("nda.list", () => {
  it("should allow admin users to list NDAs", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.nda.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should reject non-admin users from listing NDAs", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.nda.list()).rejects.toThrow("Please login");
  });
});
