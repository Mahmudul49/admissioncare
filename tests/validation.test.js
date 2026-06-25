import { describe, it, expect } from "vitest";
import { normalizeBdPhone, leadSchema } from "../lib/validation.js";

describe("normalizeBdPhone", () => {
  it("keeps a valid local number", () => expect(normalizeBdPhone("01712345678")).toBe("01712345678"));
  it("strips the +880 country code", () => expect(normalizeBdPhone("+8801712345678")).toBe("01712345678"));
  it("strips formatting/spaces/dashes", () => expect(normalizeBdPhone("+8801712-345 678")).toBe("01712345678"));
  it("rejects too-short numbers", () => expect(normalizeBdPhone("12345")).toBeNull());
  it("rejects invalid operator prefix", () => expect(normalizeBdPhone("01212345678")).toBeNull());
});

describe("leadSchema", () => {
  it("accepts a valid lead (Bengali name)", () => {
    expect(leadSchema.safeParse({ name: "রহিম উদ্দিন", phone: "01712345678" }).success).toBe(true);
  });
  it("rejects a too-short name", () => {
    expect(leadSchema.safeParse({ name: "র", phone: "01712345678" }).success).toBe(false);
  });
  it("rejects illegal phone characters", () => {
    expect(leadSchema.safeParse({ name: "রহিম", phone: "abc!!" }).success).toBe(false);
  });
  it("accepts the honeypot field (route drops it on submit)", () => {
    expect(leadSchema.safeParse({ name: "রহিম", phone: "01712345678", company_website: "bot" }).success).toBe(true);
  });
});
