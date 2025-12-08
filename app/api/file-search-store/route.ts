import { NextResponse } from "next/server";
import { getOrCreateStoreId } from "@/lib/gemini/store";

export async function GET() {
  try {
    const storeId = await getOrCreateStoreId();
    return NextResponse.json({ storeId });
  } catch (error) {
    console.error("Error managing file search store:", error);
    return NextResponse.json(
      { error: "Failed to manage file search store" },
      { status: 500 }
    );
  }
}
