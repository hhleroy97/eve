import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import App, { requestLocalReply } from "./App.jsx";
import Unit01Hero from "../UNIT-01.jsx";

describe("UNIT-01 hero", () => {
  const replyText =
    "Hartley builds strange little systems that make people lean in. Ask about the robot swarm next.";

  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: replyText }),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders the multi-agent layout and sends a prompt", async () => {
    render(<App />);

    const main = document.querySelector("main");

    expect(main).toHaveStyle({ height: "100dvh", overflow: "hidden" });
    expect(screen.getByText("Open Floor Network")).toBeInTheDocument();
    expect(screen.getByText("Circuit Breaker")).toBeInTheDocument();
    expect(screen.getByText("Room Bus Live Feed")).toBeInTheDocument();
    expect(screen.getByText("User Console")).toBeInTheDocument();
    expect(screen.getByText("UNIT-02")).toBeInTheDocument();
    expect(screen.getByText("UNIT-03")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(1);

    const input = screen.getByPlaceholderText("Ask the orchestrator...");
    fireEvent.change(input, { target: { value: "What should I ask first?" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/unit-01",
      expect.objectContaining({
        method: "POST",
      })
    );

    await waitFor(() => {
      expect(
        screen.getByText(replyText)
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText("UNIT-01 -> UNIT-02 :: incoming question")).toBeInTheDocument();
    });
  });

  it("calls the local api helper", async () => {
    await expect(
      requestLocalReply({
        input: "hello",
        messages: [{ role: "user", content: "hello" }],
      })
    ).resolves.toBe(replyText);

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/unit-01",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
    );
  });

  it("moves the eye focus toward the pointer", async () => {
    render(<Unit01Hero requestReply={vi.fn()} />);

    const robot = screen.getByTestId("unit01-robot");
    const frame = robot.parentElement;
    const leftEye = screen.getByTestId("left-eye-focus");

    frame.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 220,
      bottom: 286,
      width: 220,
      height: 286,
      toJSON: () => ({}),
    });

    window.dispatchEvent(
      new PointerEvent("pointermove", {
        clientX: 220,
        clientY: 220,
      })
    );

    await waitFor(() => {
      expect(leftEye.getAttribute("transform")).not.toBe("translate(0, 0)");
    });
  });

  it("supports a custom reply transport for real app wiring", async () => {
    const requestReply = vi.fn().mockResolvedValue({
      reply: "The real brain can live behind your own API route now.",
    });

    render(
      <Unit01Hero
        requestReply={requestReply}
        initialSpeech="Custom transport ready."
        placeholder="Wire your backend here..."
      />
    );

    const input = screen.getByPlaceholderText("Wire your backend here...");
    fireEvent.change(input, { target: { value: "Ping the real backend." } });
    fireEvent.click(screen.getByRole("button", { name: "SEND" }));

    await waitFor(() => {
      expect(requestReply).toHaveBeenCalledWith(
        expect.objectContaining({
          input: "Ping the real backend.",
          messages: [{ role: "user", content: "Ping the real backend." }],
        })
      );
    });

    await waitFor(() => {
      expect(
        screen.getByText("The real brain can live behind your own API route now.")
      ).toBeInTheDocument();
    });
  });

  it("accepts external prompt submission through the shared composer path", async () => {
    const ref = createRef();
    const requestReply = vi.fn().mockResolvedValue("Shared console routed this correctly.");

    render(<Unit01Hero ref={ref} requestReply={requestReply} showComposer={false} />);

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    await ref.current.submitPrompt("Route this through the external console.");

    await waitFor(() => {
      expect(requestReply).toHaveBeenCalledWith(
        expect.objectContaining({
          input: "Route this through the external console.",
          messages: [{ role: "user", content: "Route this through the external console." }],
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText("Shared console routed this correctly.")).toBeInTheDocument();
    });
  });

  it("lets avatar props restyle the robot", () => {
    render(
      <Unit01Hero
        requestReply={vi.fn()}
        avatar={{
          variant: "heavy",
          headFill: "#ffccdd",
          bodyFill: "#ccbbee",
          eyeTilt: 1,
          headRx: 80,
        }}
      />
    );

    expect(screen.getByTestId("avatar-head-shell")).toHaveAttribute("fill", "#ffccdd");
    expect(screen.getByTestId("avatar-body-shell")).toHaveAttribute("fill", "#ccbbee");
    expect(screen.getByTestId("avatar-head-shell")).toHaveAttribute("rx", "80");
    expect(screen.getByTestId("unit01-robot")).toHaveAttribute("data-avatar-variant", "heavy");
  });

  it("keeps the body shell wrapping up around the head", () => {
    render(<Unit01Hero requestReply={vi.fn()} avatar={{ variant: "orb" }} />);

    const head = screen.getByTestId("avatar-head-shell");
    const body = screen.getByTestId("avatar-body-shell");

    const headCy = Number(head.getAttribute("cy"));
    const bodyCy = Number(body.getAttribute("cy"));
    const bodyRy = Number(body.getAttribute("ry"));

    expect(bodyCy - bodyRy).toBeLessThan(headCy);
  });

  it("keeps the eyes graphic with a single highlight detail", () => {
    render(<Unit01Hero requestReply={vi.fn()} />);

    const leftEye = screen.getByTestId("left-eye-focus");
    const rightEye = screen.getByTestId("right-eye-focus");

    expect(leftEye.querySelectorAll("ellipse")).toHaveLength(3);
    expect(rightEye.querySelectorAll("ellipse")).toHaveLength(3);
  });
});
