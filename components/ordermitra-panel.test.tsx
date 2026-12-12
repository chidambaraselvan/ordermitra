import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrderMitraPanel } from "./ordermitra-panel";

const mockStop = jest.fn();
const mockReload = jest.fn();

let mockChatState: Record<string, unknown>;

jest.mock("ai/react", () => ({
  useChat: () => mockChatState,
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockChatState = {
    messages: [
      {
        id: "assistant-1",
        role: "assistant",
        content: "I found 2 orders for Mr. Iyer.",
      },
    ],
    input: "",
    handleInputChange: jest.fn(),
    handleSubmit: jest.fn(),
    status: "ready",
    stop: mockStop,
    reload: mockReload,
    error: null,
  };
});

test("renders a fixed assistant message", () => {
  render(<OrderMitraPanel />);

  expect(
    screen.getByText("I found 2 orders for Mr. Iyer."),
  ).toBeInTheDocument();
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

test("retry button appears after an error and calls reload", async () => {
  mockChatState.error = new Error("model unavailable");

  render(<OrderMitraPanel />);

  expect(screen.getByRole("alert")).toHaveTextContent("model unavailable");
  await userEvent.click(screen.getByText("Retry"));

  expect(mockReload).toHaveBeenCalled();
});

test("renders user messages with the You role", () => {
  mockChatState.messages = [
    {
      id: "user-1",
      role: "user",
      content: "Find Mr. Iyer's orders",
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
      content: "I found 2 orders for Mr. Iyer.",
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
      content: "It might be related to order 1042.",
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
      content: "I could not find an order for that name.",
    },
  ];

  render(<OrderMitraPanel />);

  expect(screen.getByText("Low confidence")).toBeInTheDocument();
});
