import { describe, expect, it } from "vitest";
import { generateWelcomeEmail } from "./email";

describe("generateWelcomeEmail", () => {
  it("should generate email with correct subject line", () => {
    const { subject } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(subject).toBe("Welcome to A7Astream Beta Program - Test Studio");
  });

  it("should include company name in email content", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("Test Studio");
  });

  it("should include contact person name in email content", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("Dear John Doe");
  });

  it("should include platform overview section", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("Platform Overview");
    expect(html).toContain("next-generation streaming infrastructure");
  });

  it("should include beta partner benefits", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("Beta Partner Benefits");
    expect(html).toContain("50% reduced platform fees");
    expect(html).toContain("Priority feature requests");
    expect(html).toContain("White-glove onboarding");
  });

  it("should include timeline information", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("What Happens Next");
    expect(html).toContain("Week 1-2");
    expect(html).toContain("Q2 2026");
  });

  it("should include contact information", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain("partners@a7astream.com");
  });

  it("should be valid HTML", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    // Check for basic HTML structure
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("<html>");
    expect(html).toContain("</html>");
    expect(html).toContain("<body");
    expect(html).toContain("</body>");
  });

  it("should include responsive email table structure", () => {
    const { html } = generateWelcomeEmail({
      companyName: "Test Studio",
      contactPerson: "John Doe",
    });

    expect(html).toContain('<table');
    expect(html).toContain('width="600"');
    expect(html).toContain('cellpadding="0"');
    expect(html).toContain('cellspacing="0"');
  });

  it("should handle special characters in company name", () => {
    const { html, subject } = generateWelcomeEmail({
      companyName: "Test & Co. Studios",
      contactPerson: "Jane O'Brien",
    });

    expect(subject).toContain("Test & Co. Studios");
    expect(html).toContain("Test & Co. Studios");
    expect(html).toContain("Jane O'Brien");
  });
});
