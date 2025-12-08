"use client";

import { useState, useEffect } from "react";
import FileUpload from "@/components/file-upload";
import DocumentList from "@/components/document-list";
import Chat from "@/components/chat";

export default function Home() {
  const [files, setFiles] = useState<any[]>([]);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await fetch("/api/file-search-store/files");
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files);
      }
    } catch (error) {
      console.error("Failed to fetch files", error);
    }
  };

  const handleUploadComplete = (file: any) => {
    // Refresh list
    fetchFiles();
  };

  const handleDelete = async (fileName: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    
    try {
      const res = await fetch(`/api/file-search-store/files?name=${encodeURIComponent(fileName)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchFiles();
      } else {
        alert("Failed to delete file");
      }
    } catch (error) {
      console.error("Failed to delete file", error);
      alert("Error deleting file");
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Gemini RAG System</h1>
          <p className="text-gray-600 mt-2">Upload documents and ask questions using Google Gemini</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Upload Documents</h2>
              <FileUpload onUploadComplete={handleUploadComplete} />
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <DocumentList files={files} onDelete={handleDelete} />
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 h-full">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Chat</h2>
              <Chat />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
