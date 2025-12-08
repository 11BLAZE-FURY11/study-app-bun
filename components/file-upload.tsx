"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";

interface FileUploadProps {
  onUploadComplete: (file: any) => void;
}

type UploadStatus = "idle" | "uploading" | "processing" | "completed" | "error";

export default function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    // Validation
    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage("File size exceeds 50MB limit.");
      return;
    }

    const validTypes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(file.type)) {
      setErrorMessage("Invalid file type. Please upload PDF, TXT, or DOCX.");
      return;
    }

    setStatus("uploading");
    setProgress(0);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Simulate progress (since fetch doesn't support it natively easily without XHR)
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Upload failed");
      }

      const data = await response.json();
      
      setStatus("processing");
      setProgress(95);

      // Now import to store
      const importResponse = await fetch("/api/file-search-store/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileName: data.name, displayName: data.displayName }),
      });

      if (!importResponse.ok) {
         const errorData = await importResponse.json();
         throw new Error(errorData.error || "Import to store failed");
      }
      
      const importData = await importResponse.json();

      setProgress(100);
      setStatus("completed");
      onUploadComplete(importData);
      
      // Reset after a delay
      setTimeout(() => {
        setStatus("idle");
        setProgress(0);
      }, 3000);

    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".pdf,.txt,.docx"
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className="text-gray-600">
            {status === "idle" ? (
              <>
                <p className="font-medium">Drag & drop files here</p>
                <p className="text-sm text-gray-500">or</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                >
                  Browse Files
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <p className="font-medium capitalize">{status}...</p>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${
                      status === "error" ? "bg-red-600" : "bg-blue-600"
                    }`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {errorMessage && (
            <p className="text-sm text-red-600 mt-2">{errorMessage}</p>
          )}
          
          <p className="text-xs text-gray-400 mt-4">
            Supported formats: PDF, TXT, DOCX (Max 50MB)
          </p>
        </div>
      </div>
    </div>
  );
}
