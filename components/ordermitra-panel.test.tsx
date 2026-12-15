import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrderMitraPanel } from "./ordermitra-panel";

const mockStop = jest.fn();
const mockRegenerate = jest.fn();
const mockSendMessage = jest.fn();

let mockChatState: Record<string, unknown>;

jest.mock("@ai-sdk/react", () => ({
  useChat: () => mockChatState,
}));

jest.mock("ai", () => ({
  DefaultChatTransport: jest.fn().mockImplementation((options) => options),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockChatState = {
    messages: [
      {
        id: "assistant-1",
        role: "assistant",
        parts: [
          { type: "text", text: "I found 2 orders for Mr. Iyer." },
        ],
      },
    ],
    sendMessage: mockSendMessage,
    status: "ready",
    stop: mockStop,
    regenerate: mockRegenerate,
    error: null,
  };
});

test("renders a fixed assistant message", () => {
  render(<OrderMitraPanel />);

  expect(
    screen.getByText("I found 2 orders for Mr. Iyer."),
  ).toBeInTheDocument();
});

test("sends the entered question", async () => {
  render(<OrderMitraPanel />);

  await userEvent.type(screen.getByRole("textbox"), "Find Mr. Iyer's orders");
  await userEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(mockSendMessage).toHaveBeenCalledWith({ text: "Find Mr. Iyer's orders" });
});

test("shows the typing indicator while streaming", () => {
  mockChatState.status = "streaming";

  render(<OrderMitraPanel />);

  expect(screen.getByRole("status")).toHaveTextContent("OrderMitra is typing");
});

test("stop button appears while streaming and calls stop", async () => {
  mockChatState.status = "streaming";

  render(<OrderMitraPanel />);
  await userEvent.click(screen.getByText("Stop generating"));

  expect(mockStop).toHaveBeenCalled();
});

test("stop button is not offered when nothing is streaming", () => {
  render(<OrderMitraPanel />);

  expect(screen.queryByText("Stop generating")).not.toBeInTheDocument();
});

test("retry button appears after an error and regenerates", async () => {
  mockChatState.error = new Error("model unavailable");

  render(<OrderMitraPanel />);

  expect(screen.getByRole("alert")).toHaveTextContent("model unavailable");
  await userEvent.click(screen.getByText("Retry"));

  expect(mockRegenerate).toHaveBeenCalled();
});

test("renders user messages with the You role", () => {
  mockChatState.messages = [
    {
      id: "user-1",
      role: "user",
      parts: [{ type: "text", text: "Find Mr. Iyer's orders" }],
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.getByText("You")).toBeInTheDocument();
  expect(screen.getByText("Find Mr. Iyer's orders")).toBeInTheDocument();
});

test("marks a definite assistant reply as high confidence", () => {
  mockChatState.messages = [
    {
      id: "assistant-1",
      role: "assistant",
      parts: [{ type: "text", text: "I found 2 orders for Mr. Iyer." }],
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.getByText("High confidence")).toBeInTheDocument();
});

test("marks a hedged assistant reply as medium confidence", () => {
  mockChatState.messages = [
    {
      id: "assistant-1",
      role: "assistant",
      parts: [{ type: "text", text: "It might be related to order 1042." }],
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.getByText("Medium confidence")).toBeInTheDocument();
});

test("marks an uncertain assistant reply as low confidence", () => {
  mockChatState.messages = [
    {
      id: "assistant-1",
      role: "assistant",
      parts: [{ type: "text", text: "I could not find an order for that name." }],
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.getByText("Low confidence")).toBeInTheDocument();
});

test("renders safely when a message has no parts", () => {
  mockChatState.messages = [
    {
      id: "assistant-legacy",
      role: "assistant",
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.queryByText("I found 2 orders for Mr. Iyer.")).not.toBeInTheDocument();
});

test("renders the empty state when messages is undefined", () => {
  mockChatState.messages = undefined;

  render(<OrderMitraPanel />);

  expect(screen.getByText("Ask about an order to get started.")).toBeInTheDocument();
});

test("waits until streaming finishes before showing confidence", () => {
  mockChatState.status = "streaming";
  mockChatState.messages = [
    {
      id: "assistant-1",
      role: "assistant",
      parts: [{ type: "text", text: "I found 2 orders for Mr. Iyer." }],
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.queryByText("High confidence")).not.toBeInTheDocument();
  expect(screen.getByText("I found 2 orders for Mr. Iyer.")).toBeInTheDocument();
});
