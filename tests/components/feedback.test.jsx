import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FeedbackForm } from "@/components/feedback/feedback-form";
import { Dialog } from "@/components/ui/dialog";
import {
  FEEDBACK_TYPES,
  WEB3FORMS_ENDPOINT,
  buildFeedbackPayload,
  submitFeedback,
  validateFeedback,
} from "@/lib/feedback";
import { useWorkspaceStore } from "@/stores/workspace-store";

const ok = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) });

describe("validateFeedback", () => {
  it("accepts a valid message with and without email", () => {
    expect(validateFeedback({ type: "bug", message: "The graph overlaps on mobile." }).ok).toBe(true);
    expect(validateFeedback({ type: "bug", message: "The graph overlaps on mobile.", email: "a@b.co" }).ok).toBe(true);
  });

  it("rejects short, long, unknown-type and malformed-email input", () => {
    expect(validateFeedback({ type: "bug", message: "short" }).errors.message).toMatch(/at least 10/);
    expect(validateFeedback({ type: "bug", message: "x".repeat(2001) }).errors.message).toMatch(/under 2000/);
    expect(validateFeedback({ type: "nope", message: "long enough message" }).errors.type).toBeDefined();
    expect(validateFeedback({ type: "bug", message: "long enough message", email: "not-an-email" }).errors.email).toBeDefined();
    expect(validateFeedback({ type: "bug", message: "          " }).ok).toBe(false); // whitespace only
  });
});

describe("buildFeedbackPayload", () => {
  it("builds subject, message and optional email, with the honeypot field", () => {
    const payload = buildFeedbackPayload({
      accessKey: "k",
      type: "algorithm",
      message: "  Please add Dijkstra's algorithm  ",
      email: " me@x.io ",
    });
    expect(payload).toMatchObject({
      access_key: "k",
      subject: "[AlgoMotion] Algorithm request: Please add Dijkstra's algorithm",
      email: "me@x.io",
      botcheck: "",
    });
    expect(payload.message).toBe("Please add Dijkstra's algorithm");
  });

  it("only includes context when given, and truncates long inputs and subjects", () => {
    const withContext = buildFeedbackPayload({
      accessKey: "k",
      type: "bug",
      message: "m".repeat(200),
      context: { page: "/algorithms/kadane", algorithm: "Kadane", step: "3 of 9", input: "x".repeat(2000) },
    });
    expect(withContext.message).toContain("Page: /algorithms/kadane");
    expect(withContext.message).toContain("Algorithm: Kadane");
    expect(withContext.message.length).toBeLessThan(1500);
    expect(withContext.subject.length).toBeLessThan(90);
    expect(buildFeedbackPayload({ accessKey: "k", type: "bug", message: "no context here" })).not.toHaveProperty("email");
  });
});

describe("submitFeedback", () => {
  const values = { type: "suggestion", message: "A dark/light toggle please", email: "" };

  it("posts JSON to Web3Forms and resolves ok", async () => {
    const fetchImpl = vi.fn(ok);
    const result = await submitFeedback(values, { accessKey: "abc", fetchImpl });
    expect(result).toEqual({ ok: true });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(WEB3FORMS_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body).access_key).toBe("abc");
  });

  it("never throws: reports not-configured, rejected and network failures", async () => {
    expect((await submitFeedback(values, { accessKey: "", fetchImpl: ok })).reason).toBe("not-configured");
    const rejected = await submitFeedback(values, {
      accessKey: "k",
      fetchImpl: () => Promise.resolve({ ok: false, json: () => Promise.resolve({ success: false, message: "Invalid key" }) }),
    });
    expect(rejected).toMatchObject({ ok: false, reason: "rejected", message: "Invalid key" });
    const down = await submitFeedback(values, { accessKey: "k", fetchImpl: () => Promise.reject(new Error("offline")) });
    expect(down.reason).toBe("network");
    const badJson = await submitFeedback(values, {
      accessKey: "k",
      fetchImpl: () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error("not json")) }),
    });
    expect(badJson.ok).toBe(false);
  });
});

function renderForm(props) {
  return render(
    <Dialog open>
      <FeedbackForm {...props} />
    </Dialog>,
  );
}

describe("FeedbackForm", () => {
  afterEach(() => useWorkspaceStore.getState().close());

  it("validates inline and does not send invalid feedback", async () => {
    const user = userEvent.setup();
    const fetchImpl = vi.fn(ok);
    renderForm({ accessKey: "k", fetchImpl });
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/at least 10 characters/);
    await user.type(screen.getByLabelText("Your message"), "A perfectly fine suggestion");
    await user.type(screen.getByLabelText(/Email/), "bad-email");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/doesn't look right/);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("sends the selected type and message, then shows a thank-you state", async () => {
    const user = userEvent.setup();
    const fetchImpl = vi.fn(ok);
    renderForm({ accessKey: "k", fetchImpl });
    await user.click(screen.getByRole("radio", { name: "Algorithm request" }));
    expect(screen.getByRole("radio", { name: "Algorithm request" })).toHaveAttribute("aria-checked", "true");
    await user.type(screen.getByLabelText("Your message"), "Please add Dijkstra with a priority queue view");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText("Thank you!")).toBeInTheDocument();
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.subject).toContain("Algorithm request");
    expect(body.message).toContain("Dijkstra");
    expect(body.message).toContain("Page:");
  });

  it("disables the button while sending (no double submit) and recovers from errors", async () => {
    const user = userEvent.setup();
    let resolve;
    const fetchImpl = vi
      .fn()
      .mockImplementationOnce(() => new Promise((r) => (resolve = r)))
      .mockImplementationOnce(ok);
    renderForm({ accessKey: "k", fetchImpl });
    await user.type(screen.getByLabelText("Your message"), "The step counter overlaps on phones");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    resolve({ ok: false, json: () => Promise.resolve({ success: false, message: "Service busy" }) });
    expect(await screen.findByRole("alert")).toHaveTextContent("Service busy");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Thank you!")).toBeInTheDocument();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("includes the algorithm context only when the user leaves the box checked", async () => {
    const user = userEvent.setup();
    useWorkspaceStore.getState().openAlgorithm("kadane");
    const fetchImpl = vi.fn(ok);
    renderForm({ accessKey: "k", fetchImpl });
    expect(screen.getByText(/Kadane's Maximum Subarray · step 1 of/)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Your message"), "Restart explanation is confusing");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled());
    const withContext = JSON.parse(fetchImpl.mock.calls[0][1].body).message;
    expect(withContext).toContain("Algorithm: Kadane's Maximum Subarray");
    expect(withContext).toContain("Input: ");
  });

  it("omits the algorithm context when unchecked, and hides the option outside a workspace", async () => {
    const user = userEvent.setup();
    useWorkspaceStore.getState().openAlgorithm("kadane");
    const fetchImpl = vi.fn(ok);
    const { unmount } = renderForm({ accessKey: "k", fetchImpl });
    await user.click(screen.getByRole("checkbox", { name: /include what i/i }));
    await user.type(screen.getByLabelText("Your message"), "Restart explanation is confusing");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(fetchImpl).toHaveBeenCalled());
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body).message).not.toContain("Algorithm:");
    unmount();

    useWorkspaceStore.getState().close();
    renderForm({ accessKey: "k", fetchImpl });
    expect(screen.queryByRole("checkbox", { name: /include what i/i })).toBeNull();
  });

  it("silently drops submissions where the honeypot was filled", async () => {
    const user = userEvent.setup();
    const fetchImpl = vi.fn(ok);
    renderForm({ accessKey: "k", fetchImpl });
    await user.type(screen.getByLabelText("Your message"), "Totally legitimate message");
    fireEventClick(document.querySelector("input[name='botcheck']"));
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText("Thank you!")).toBeInTheDocument();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("explains when the access key is missing and disables sending", () => {
    renderForm({ accessKey: "" });
    expect(screen.getByRole("alert")).toHaveTextContent(/isn’t configured/);
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("offers exactly the documented feedback types", () => {
    renderForm({ accessKey: "k" });
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(FEEDBACK_TYPES.map((t) => t.label));
  });
});

function fireEventClick(element) {
  element.click();
}
