# Architecture Design

## System Overview

The Gemini RAG system follows a client-server architecture built on Next.js 16 with App Router. The system integrates with Google's Gemini API for document embeddings, semantic search, and AI-powered question answering.

```
┌─────────────────────────────────────────────────────────────┐
│                        Next.js App                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                  Client (Browser)                     │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │  │
│  │  │ File Upload  │  │  Chat UI     │  │  Document  │  │  │
│  │  │  Component   │  │  Component   │  │    List    │  │  │
│  │  └──────┬───────┘  └──────┬───────┘  └─────┬──────┘  │  │
│  └─────────┼──────────────────┼─────────────────┼─────────┘  │
│            │                  │                 │            │
│            │  FormData        │  JSON (msg)     │  Fetch     │
│            ▼                  ▼                 ▼            │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Server (API Routes)                        │ │
│  │  ┌──────────┐  ┌──────────┐  ┌─────────────────────┐   │ │
│  │  │ /api/    │  │ /api/    │  │ /api/file-search-   │   │ │
│  │  │ upload   │  │ chat     │  │ store/*             │   │ │
│  │  └────┬─────┘  └────┬─────┘  └──────────┬──────────┘   │ │
│  └───────┼─────────────┼────────────────────┼──────────────┘ │
└──────────┼─────────────┼────────────────────┼────────────────┘
           │             │                    │
           │             │                    │
    ┌──────▼─────────────▼────────────────────▼──────┐
    │         Gemini SDK Client (lib/gemini)         │
    │  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
    │  │ Files    │  │ Models   │  │ FileSearch   │  │
    │  │ API      │  │ API      │  │ Stores API   │  │
    │  └──────────┘  └──────────┘  └──────────────┘  │
    └────────────────────┬───────────────────────────┘
                         │  HTTPS
                         ▼
        ┌────────────────────────────────────┐
        │      Google Gemini API             │
        │  ┌──────────┐  ┌─────────────────┐ │
        │  │ File     │  │ File Search     │ │
        │  │ Storage  │  │ (Embeddings +   │ │
        │  │          │  │  Retrieval)     │ │
        │  └──────────┘  └─────────────────┘ │
        └────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

**1. Main Page (`app/page.tsx`)**
- Root component orchestrating the RAG interface
- Manages global state: chat history, uploaded files, file search store ID
- Coordinates communication between child components
- Implements localStorage for state persistence

**2. File Upload Component (`components/file-upload.tsx`)**
- Drag-and-drop file zone with click-to-browse fallback
- Client-side validation (file size, MIME type)
- Progress tracking during upload
- Status display (uploading → processing → indexed)
- Props: `onUploadComplete`, `maxFileSize`, `acceptedTypes`

**3. Document List Component (`components/document-list.tsx`)**
- Displays all uploaded files with metadata
- Delete functionality with confirmation
- Filter/search within uploaded documents
- Responsive grid/list layout
- Props: `files`, `onDelete`, `onFileClick`

**4. Chat Component (`components/chat.tsx`)**
- Message display area with auto-scroll
- Input field with character counter
- Loading states during API calls
- Optimistic UI updates
- Props: `messages`, `onSendMessage`, `isLoading`

**5. Message Component (`components/message.tsx`)**
- Renders individual messages (user/assistant)
- Parses and displays citations inline
- Shows sources section for AI responses
- Props: `content`, `role`, `citations`, `timestamp`

**6. Citation Component (`components/citation.tsx`)**
- Superscript citation numbers
- Click interaction for source preview
- Tooltip/popover with excerpt
- Props: `citationNumber`, `sourceDocument`, `excerpt`, `onClick`

### Backend API Routes

**1. File Search Store Management (`app/api/file-search-store/route.ts`)**

```typescript
// GET /api/file-search-store
// Returns existing store or creates new one
Response: {
  storeId: string;
  displayName: string;
  createdAt: string;
}

// POST /api/file-search-store
// Creates a new file search store
Request: { displayName: string }
Response: { storeId: string }
```

**2. File Upload (`app/api/upload/route.ts`)**

```typescript
// POST /api/upload
Request: FormData { file: File }
Response: {
  fileUri: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  displayName: string;
}
```

**3. File Import (`app/api/file-search-store/import/route.ts`)**

```typescript
// POST /api/file-search-store/import
Request: {
  fileUri: string;
  storeId: string;
  chunkingConfig?: {
    maxTokensPerChunk: number;
    maxOverlapTokens: number;
  }
}
Response: {
  success: boolean;
  operationId: string;
  status: 'processing' | 'completed' | 'failed';
}
```

**4. File List (`app/api/files/route.ts`)**

```typescript
// GET /api/files?storeId={storeId}
Response: {
  files: Array<{
    id: string;
    displayName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
    status: 'indexed' | 'processing' | 'failed';
  }>
}

// DELETE /api/files/{fileId}
Response: { success: boolean }
```

**5. Chat/RAG Query (`app/api/chat/route.ts`)**

```typescript
// POST /api/chat
Request: {
  message: string;
  storeId: string;
  conversationHistory?: Array<{
    role: 'user' | 'model';
    content: string;
  }>;
  metadataFilter?: string; // e.g., 'author="John"'
}
Response: {
  response: string;
  citations: Array<{
    startIndex: number;
    endIndex: number;
    sourceDocument: string;
    sourceUri: string;
    excerpt?: string;
  }>;
  usedGrounding: boolean;
}
```

## Data Flow

### File Upload Flow

```
1. User drops file → FileUpload component
2. Client validates file (size, type)
3. FormData sent to POST /api/upload
4. API route calls ai.files.upload()
5. Gemini returns file URI
6. Auto-trigger POST /api/file-search-store/import
7. API imports file to store with chunking config
8. Poll operation status until done
9. Update UI with "Indexed" status
10. File now searchable via RAG
```

### Chat/Query Flow

```
1. User types question → Chat component
2. Optimistically add user message to UI
3. POST /api/chat with message + storeId
4. API route calls models.generateContent() with fileSearch tool
5. Gemini searches store, retrieves chunks, generates response
6. API parses groundingMetadata for citations
7. Response + citations returned to client
8. Message component renders response with inline citations
9. Sources section populated with cited documents
```

## State Management

### Client-Side State

```typescript
// app/page.tsx
interface AppState {
  fileSearchStoreId: string | null;
  uploadedFiles: UploadedFile[];
  chatHistory: Message[];
  isLoading: boolean;
  error: string | null;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: Citation[];
  timestamp: Date;
}

interface UploadedFile {
  id: string;
  displayName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'indexed' | 'failed';
}

interface Citation {
  number: number;
  startIndex: number;
  endIndex: number;
  sourceDocument: string;
  sourceUri: string;
  excerpt?: string;
}
```

### Server-Side State

**In-Memory Store (Phase 1)**
```typescript
// lib/gemini/store-cache.ts
const storeCache = new Map<string, string>(); // key: 'global', value: storeId

export function getStoreId(): string | null {
  return storeCache.get('global') ?? null;
}

export function setStoreId(storeId: string): void {
  storeCache.set('global', storeId);
}
```

**Future: Database (Phase 2)**
- Store file search store ID in PostgreSQL/MongoDB
- Track per-user stores for multi-tenancy
- Store chat history for retrieval
- Track file metadata and usage stats

## Security Considerations

### API Key Protection
- Store `GEMINI_API_KEY` in `.env.local` (server-side only)
- Never expose API key in client-side code
- Validate all API requests come from authenticated Next.js routes
- Consider rate limiting per IP to prevent abuse

### File Upload Security
- Validate MIME types on server (don't trust client)
- Scan uploaded files for malware (future enhancement)
- Limit file sizes to prevent DoS (50MB max)
- Sanitize filenames to prevent directory traversal

### Input Validation
- Validate all user inputs with Zod schemas
- Sanitize chat messages to prevent XSS
- Escape special characters in metadata filters
- Implement CSRF protection on API routes

## Performance Optimizations

### Client-Side
- Lazy load chat messages (virtualized scrolling for long conversations)
- Debounce file upload validation (500ms)
- Cache uploaded file list in React Query/SWR
- Use React.memo for message components to prevent re-renders

### Server-Side
- Cache file search store ID in memory (avoid repeated API calls)
- Implement request deduplication for concurrent uploads
- Use streaming responses for large AI-generated content (Phase 2)
- Compress API responses with gzip

### Gemini API
- Batch file imports when possible
- Use optimal chunking config (200 tokens/chunk, 20 overlap)
- Set reasonable timeouts (30s for generateContent)
- Implement exponential backoff for rate limit errors

## Error Handling Strategy

### Client-Side Errors
- Network errors → Retry button with exponential backoff
- Validation errors → Inline form feedback
- File upload errors → Show error toast with reason
- Chat API errors → Display in chat as system message

### Server-Side Errors
- Gemini API errors → Log with context, return user-friendly message
- File not found → 404 with helpful message
- Rate limits → 429 with retry-after header
- Invalid API key → 500 with setup instructions

### Error Logging
```typescript
// lib/logger.ts
export function logError(context: string, error: Error, metadata?: any) {
  console.error(`[${context}]`, error.message, metadata);
  // Future: Send to error tracking service (Sentry, LogRocket)
}
```

## Scalability Considerations

### Current Limitations (Phase 1)
- Single global file search store (all users share documents)
- No persistent storage (store ID lost on server restart)
- No user authentication/isolation
- In-memory caching only

### Future Enhancements
- **Multi-tenancy**: Per-user file search stores with auth
- **Database**: Persistent storage for stores, files, chat history
- **Caching**: Redis for file metadata and store IDs
- **CDN**: Serve uploaded files via CDN for faster access
- **Background Jobs**: Queue file imports for async processing
- **Monitoring**: Track API usage, response times, error rates

## Technology Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| Frontend Framework | Next.js 16 + React 19 | Modern App Router, built-in API routes, TypeScript support |
| Language | TypeScript | Type safety, better DX, catch errors at compile time |
| Styling | Tailwind CSS 4 | Utility-first, responsive, already in project |
| Gemini Integration | `@google/genai` SDK | Official SDK, TypeScript types, handles auth/retries |
| State Management | React useState + useEffect | Simple for phase 1, can migrate to Zustand/Redux later |
| Validation | Zod | Runtime type validation, schema-first approach |
| API Client | Native fetch | No extra dependencies, built-in to Next.js |

## Deployment Architecture

```
┌─────────────────────────────────────────┐
│         Vercel (or similar PaaS)        │
│  ┌───────────────────────────────────┐  │
│  │       Next.js App (SSR + API)     │  │
│  │  ┌──────────┐    ┌──────────┐    │  │
│  │  │ Frontend │    │ API      │    │  │
│  │  │ (React)  │◄───┤ Routes   │    │  │
│  │  └──────────┘    └─────┬────┘    │  │
│  └────────────────────────┼──────────┘  │
└───────────────────────────┼─────────────┘
                            │ HTTPS
                            ▼
        ┌────────────────────────────────┐
        │   Google Gemini API (Cloud)    │
        │  - File Storage                │
        │  - Embeddings Generation       │
        │  - Semantic Search             │
        │  - Content Generation          │
        └────────────────────────────────┘
```

**Environment Variables**
```bash
GEMINI_API_KEY=your-api-key-here
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-app.com
```

## Testing Strategy

### Unit Tests
- Citation parser logic
- File validation utilities
- State management hooks

### Integration Tests
- API route handlers with mocked Gemini SDK
- File upload flow end-to-end
- Chat message submission and response handling

### E2E Tests (Future)
- User uploads file → asks question → sees citations
- Multiple file uploads with concurrent processing
- Error recovery scenarios

## Open Questions & Trade-offs

**Q: Should we implement streaming responses in Phase 1?**
- **Decision**: No, complete responses first. Streaming adds complexity (SSE/WebSockets).
- **Trade-off**: Users wait longer for full responses, but simpler implementation.

**Q: How to handle file search store persistence across deployments?**
- **Decision**: Environment variable for store ID initially, migrate to DB in Phase 2.
- **Trade-off**: Manual setup step but avoids database dependency early.

**Q: Should citations be clickable links or in-page previews?**
- **Decision**: Hybrid - citations expand inline, with "View Full Document" link.
- **Trade-off**: More complex UI but better UX than forcing external navigation.

**Q: How to handle rate limiting from Gemini API?**
- **Decision**: Client-side retry with exponential backoff + user feedback.
- **Trade-off**: Users may wait during rate limits, but transparent about issues.
