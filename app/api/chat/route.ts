import { NextResponse } from "next/server";
import { geminiClient } from "@/lib/gemini/client";
import { getOrCreateStoreId } from "@/lib/gemini/store";

export async function POST(request: Request) {
  try {
    const { message, history } = await request.json();
    const storeId = await getOrCreateStoreId();

    // Format history
    // Gemini expects: [{ role: "user" | "model", parts: [{ text: "..." }] }]
    const contents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // Add current message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    // Use gemini-1.5-flash for speed and cost
    const model = geminiClient.getGenerativeModel({
      model: "gemini-1.5-flash",
      tools: [
        {
          // @ts-ignore - The SDK types might be slightly different depending on version
          fileSearch: {
            fileSearchStoreNames: [storeId],
          },
        },
      ],
    });

    const result = await model.generateContent({
      contents,
    });

    const response = result.response;
    const text = response.text();
    
    // Extract citations
    // @ts-ignore
    const citations = response.candidates?.[0]?.citationMetadata?.citationSources || [];

    return NextResponse.json({
      text,
      citations,
    });

  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 });
  }
}
