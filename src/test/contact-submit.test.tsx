import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("protects the submitted draft and allows retry after a failed request", async () => {
  vi.stubEnv("VITE_WEB3FORMS_KEY", "test-only");
  const { Contact } = await import("@/components/site/Contact");
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ success: false }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ success: true }));
  render(<Contact />);
  const fields = ["Name", "Email", "Message"].map((label) => screen.getByLabelText(label));
  const values = ["Example", "example@example.org", "Hello"];
  fields.forEach((field, i) => fireEvent.change(field, { target: { value: values[i] } }));
  const submit = screen.getByRole("button", { name: "Send message" });
  fireEvent.click(submit);
  fireEvent.submit(submit.closest("form")!);
  expect(send).toHaveBeenCalledTimes(1);
  fields.forEach((field) => expect(field).toHaveAttribute("readonly"));
  await screen.findByRole("alert");
  fields.forEach((field, i) => {
    expect(field).not.toHaveAttribute("readonly");
    expect(field).toHaveValue(values[i]);
  });
  fireEvent.click(submit);
  await screen.findByText("Send another");
  expect(send).toHaveBeenCalledTimes(2);
}, 15000);
