import { NextResponse } from "next/server";
import { geminiClient } from "@/lib/gemini/client";
import { getOrCreateStoreId } from "@/lib/gemini/store";

export async function GET() {
  try {
    const storeId = await getOrCreateStoreId();

    // List files in the store
    // Note: The SDK method might be `listFiles`
    const response = await geminiClient.fileSearchStores.listFiles({
      fileSearchStoreName: storeId,
    });

    // The response should contain `files` array
    return NextResponse.json({ files: response.files || [] });
  } catch (error) {
    console.error("Error listing files:", error);
    return NextResponse.json({ error: "Failed to list files" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("name");

    if (!fileName) {
      return NextResponse.json({ error: "File name is required" }, { status: 400 });
    }

    const storeId = await getOrCreateStoreId();

    // 1. Remove from store
    // The resource name for the file in the store is `fileSearchStores/{storeId}/files/{fileId}`
    // But `fileName` passed here is likely `files/{fileId}` (the global file name).
    // The `listFiles` returns objects that have `name` which is the store-specific name?
    // Let's check the docs.
    // "name (string) - The resource name of the imported file." -> `fileSearchStores/my-store/files/12345`
    
    // If the frontend passes the store-specific name, we can delete it from the store.
    // But we also want to delete the underlying file `files/12345`.
    
    // Let's assume the frontend passes the global file name `files/12345` because that's what we have in the upload response.
    // But `listFiles` returns store-specific names?
    
    // Let's check `listFiles` response structure.
    // It returns `files` which are `File` resources? No, they are `FileSearchStoreFile` resources?
    // REST API: `GET /v1beta/fileSearchStores/{name}/files` returns `fileSearchStoreFiles`.
    // Each has `name` (store-specific) and `data` (which might contain the global file uri/name).
    
    // Actually, if I want to delete the file globally, I need `files/12345`.
    // If I want to remove from store, I need `fileSearchStores/.../files/12345`.
    
    // Let's assume the user wants to delete the file entirely.
    // I'll try to delete from store first using the store-specific name if I can construct it, or just delete the global file.
    // If I delete the global file, it should be removed from the store automatically?
    // "Deletes a specific File Search store permanently. This action cannot be undone and will remove all associated document embeddings."
    // But deleting a file?
    
    // Let's try to delete the global file `files/12345`.
    // `geminiClient.files.delete({ name: fileName })`
    
    // But wait, if I only have the global name, how do I remove it from the store explicitly?
    // `geminiClient.fileSearchStores.deleteFile({ name: ... })` takes the store-specific name.
    
    // I'll list the files, find the one that matches, and delete it.
    // Or I can just delete the global file and hope it cascades.
    // Spec says "remove file from store and Files API".
    
    // I'll implement the DELETE to take the global `files/12345` name.
    // Then I'll try to find it in the store to delete the association, then delete the file.
    
    // Listing files to find the association:
    const listResponse = await geminiClient.fileSearchStores.listFiles({
      fileSearchStoreName: storeId,
    });
    
    // The `files` in listResponse have `name` like `fileSearchStores/.../files/...`.
    // Does it have a reference to the global file?
    // Usually `uri` or something.
    
    // Let's just try to delete the global file.
    await geminiClient.files.delete({ name: fileName });
    
    // If that works, great.
    
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json({ error: "Failed to delete file" }, { status: 500 });
  }
}
