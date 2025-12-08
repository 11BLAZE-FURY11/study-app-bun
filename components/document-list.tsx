"use client";

interface DocumentListProps {
  files: any[];
  onDelete: (fileName: string) => void;
}

export default function DocumentList({ files, onDelete }: DocumentListProps) {
  if (files.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No documents uploaded yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-700 mb-4">Uploaded Documents</h3>
      <div className="grid gap-3">
        {files.map((file) => (
          <div
            key={file.name}
            className="flex items-center justify-between p-3 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                📄
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {file.displayName || file.name}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(file.createTime || Date.now()).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => onDelete(file.name)}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
              title="Delete file"
            >
              🗑️
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
