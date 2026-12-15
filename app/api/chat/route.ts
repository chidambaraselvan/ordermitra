import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
} from "ai";
import { z } from "zod";
import { groq } from "@ai-sdk/groq";
import { searchOrders } from "@/lib/tools/search-orders";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();
  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: groq("openai/gpt-oss-20b"),
    system:
      "You are OrderMitra, an assistant for a small Indian retail shop. " +
      "Use the searchOrders tool to answer questions about orders. " +
      "Never invent an order that the tool did not return.",
    messages: modelMessages,
    tools: {
      searchOrders: tool({
        description: searchOrders.description,
        inputSchema: z.object({
          customerName: z.string().optional(),
          status: z
            .enum(["placed", "packed", "shipped", "delivered"])
            .optional(),
        }),
        execute: async (input: any) => searchOrders.execute(input),
      }),
    },
    stopWhen: isStepCount(5),
  });

  const uiMessageStream = toUIMessageStream({
    stream: result.stream,
    originalMessages: messages,
  });

  return createUIMessageStreamResponse({
    stream: uiMessageStream,
  });
}
