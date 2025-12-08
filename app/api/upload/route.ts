import { NextResponse } from "next/server";
import { geminiClient } from "@/lib/gemini/client";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validation
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: "File size exceeds 50MB limit" }, { status: 400 });
    }

    const validTypes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    // Save to temp file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const tempFilePath = join(tmpdir(), file.name);
    
    await writeFile(tempFilePath, buffer);

    try {
      // Upload to Gemini
      const uploadResponse = await geminiClient.files.upload({
        file: tempFilePath,
        config: {
          displayName: file.name,
        },
      });

      // Clean up temp file
      await unlink(tempFilePath);

      return NextResponse.json({
        uri: uploadResponse.uri,
        name: uploadResponse.name,
        displayName: uploadResponse.displayName,
        mimeType: uploadResponse.mimeType,
      });
    } catch (uploadError) {
      // Ensure temp file is cleaned up even if upload fails
      await unlink(tempFilePath).catch(() => {});
      throw uploadError;
    }

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "File upload failed" }, { status: 500 });
  }
}
