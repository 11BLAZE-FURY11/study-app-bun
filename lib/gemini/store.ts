import { geminiClient } from "./client";

// In-memory storage for the store ID (Phase 1)
let activeStoreId: string | null = null;
const STORE_DISPLAY_NAME = "Gemini RAG Store";

export async function getOrCreateStoreId(): Promise<string> {
  if (activeStoreId) {
    return activeStoreId;
  }

  // Create a new store
  const createResponse = await geminiClient.fileSearchStores.create({
    config: {
      displayName: STORE_DISPLAY_NAME,
    },
  });

  if (!createResponse.name) {
    throw new Error("Failed to create file search store: No name returned");
  }

  activeStoreId = createResponse.name;
  console.log(`Created new File Search Store: ${activeStoreId}`);

  return activeStoreId;
}
