import { describe, expect, test } from "bun:test";
import { sendContactMessage, type ContactFormState } from "./contact";

const idle: ContactFormState = { status: "idle", message: "" };

function makeForm(fields: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.set(key, value);
  }
  return form;
}

describe("sendContactMessage", () => {
  test("silently accepts honeypot submissions", async () => {
    const result = await sendContactMessage(
      idle,
      makeForm({
        website: "https://spam.example",
        name: "Bot",
        email: "bot@example.com",
        message: "buy now",
      })
    );
    expect(result.status).toBe("success");
  });

  test("rejects missing name", async () => {
    const result = await sendContactMessage(
      idle,
      makeForm({ name: "   ", email: "a@b.com", message: "hello" })
    );
    expect(result.status).toBe("error");
  });

  test("rejects invalid email", async () => {
    const result = await sendContactMessage(
      idle,
      makeForm({ name: "Alice", email: "not-an-email", message: "hello" })
    );
    expect(result.status).toBe("error");
  });

  test("rejects empty or oversized message", async () => {
    const empty = await sendContactMessage(
      idle,
      makeForm({ name: "Alice", email: "alice@example.com", message: "" })
    );
    expect(empty.status).toBe("error");

    const tooLong = await sendContactMessage(
      idle,
      makeForm({
        name: "Alice",
        email: "alice@example.com",
        message: "x".repeat(2001),
      })
    );
    expect(tooLong.status).toBe("error");
  });
});
