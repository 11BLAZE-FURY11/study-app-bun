# Implementation Tasks

## Phase 1: Infrastructure & API Setup

### Task 1.1: Environment Configuration
- [x] Add `GEMINI_API_KEY` to `.env.local`
- [x] Create `.env.example` with placeholder values
- [x] Install `@google/genai` package
- [x] Configure TypeScript types for Gemini SDK
- [x] Update `.gitignore` to exclude `.env.local`

**Validation**: Run `npm install` successfully and verify no build errors

---

### Task 1.2: Gemini Client Initialization
- [x] Create `lib/gemini/client.ts` with GoogleGenAI client initialization
- [x] Implement error handling for missing API key
- [x] Export singleton client instance
- [x] Add JSDoc comments for client usage

**Validation**: Import client in a test file and verify it initializes without errors

---

### Task 1.3: File Search Store Management API Route
- [x] Create `app/api/file-search-store/route.ts`
- [x] Implement GET endpoint to retrieve or create file search store
- [x] Store file search store ID in memory/cache (use simple in-memory Map for phase 1)
- [x] Add error handling for API failures
- [x] Return store metadata as JSON

**Validation**: Call GET endpoint and verify store is created or existing store is returned

---

## Phase 2: File Upload Functionality

### Task 2.1: File Upload UI Component
- [x] Create `components/file-upload.tsx` with drag-and-drop zone
- [x] Add file input with accept filter (`.pdf,.txt,.docx`)
- [x] Implement file size validation (max 50MB) on client side
- [x] Show file upload progress bar
- [x] Display upload status (uploading, processing, completed, failed)

**Validation**: Upload a test PDF and see progress bar update, file appears in list

---

### Task 2.2: File Upload API Route
- [x] Create `app/api/upload/route.ts` with POST handler
- [x] Implement file validation (size, MIME type)
- [x] Use `ai.files.upload()` from Gemini SDK
- [x] For files > 10MB, use resumable upload protocol
- [x] Return file metadata (uri, name, displayName)

**Validation**: Upload a file via API and verify it appears in Gemini Files API

---

### Task 2.3: File Import to Store
- [x] Create `app/api/file-search-store/import/route.ts`
- [x] Accept file URI from upload response
- [x] Call `fileSearchStores.importFile()` with chunking config
- [x] Poll operation status until `operation.done === true`
- [x] Return success/failure status with error details

**Validation**: Upload and import a file, verify it's searchable via Gemini console

---

### Task 2.4: File List Management
- [x] Create `components/document-list.tsx` to display uploaded files
- [x] Implement GET endpoint to list files in store
- [x] Show file metadata (name, size, upload date, status)
- [x] Add delete button with confirmation dialog
- [x] Implement DELETE endpoint to remove file from store and Files API

**Validation**: Upload 3 files, verify all appear in list, delete one and confirm removal

---

## Phase 3: RAG Chat Interface

### Task 3.1: Chat UI Component
- [x] Create `components/chat.tsx` with message display area
- [x] Implement message input with character counter (max 2000)
- [x] Show user messages and AI responses in conversation flow
- [x] Add loading indicator during API calls
- [x] Style with Tailwind CSS for responsive design

**Validation**: Type a message and see it appear in chat history

---

### Task 3.2: Chat API Route with File Search
- [x] Create `app/api/chat/route.ts` with POST handler
- [x] Accept user message and conversation history
- [x] Configure file search tool with store ID
- [x] Call `models.generateContent()` with tools parameter
- [ ] Return AI response with grounding metadata

**Validation**: Send a query about an uploaded document, verify response references content

---

### Task 3.3: Chat State Management
- [ ] Implement React state for chat history in `app/page.tsx`
- [ ] Add message type definitions (user, assistant, system)
- [ ] Handle message submission from chat component
- [ ] Update UI optimistically (show user message immediately)
- [ ] Store chat history in localStorage for persistence

**Validation**: Send multiple messages, refresh page, verify history persists

---

### Task 3.4: Error Handling in Chat
- [ ] Add try-catch blocks in chat API route
- [ ] Handle rate limiting with exponential backoff
- [ ] Display user-friendly error messages in chat
- [ ] Add retry button for failed messages
- [ ] Log errors to console with request details

**Validation**: Simulate API error, verify error message appears with retry option

---

## Phase 4: Citation Display

### Task 4.1: Citation Parser
- [ ] Create `lib/citations/parser.ts` to extract grounding metadata
- [ ] Map citation startIndex/endIndex to text positions
- [ ] Build citation data structure linking text ranges to sources
- [ ] Handle edge cases (no citations, overlapping ranges)

**Validation**: Parse sample API response and verify citations are correctly extracted

---

### Task 4.2: Citation Rendering in Messages
- [ ] Update chat message component to display inline citations
- [ ] Insert superscript citation numbers [1], [2], etc.
- [ ] Create sources section below each message
- [ ] List cited documents with titles and excerpts
- [ ] Make citations clickable to highlight sources

**Validation**: Send query, verify citations appear inline and in sources section

---

### Task 4.3: Citation Interaction
- [ ] Implement click handler on citation numbers
- [ ] Show tooltip/popover with source preview
- [ ] Highlight corresponding source in sources section
- [ ] Add smooth scroll to source when citation clicked
- [ ] Style active citation with distinct color

**Validation**: Click citation [1], verify source highlights and scrolls into view

---

### Task 4.4: Source Document Preview
- [ ] Add "View Document" link for each cited source
- [ ] For PDFs, open in new tab with browser viewer
- [ ] For non-viewable formats, trigger download
- [ ] Show file metadata on hover (upload date, size)
- [ ] Display excerpt from cited passage (up to 200 chars)

**Validation**: Click "View Document" on a PDF citation, verify it opens in new tab

---

## Phase 5: Polish & Testing

### Task 5.1: Responsive Design
- [ ] Test UI on mobile, tablet, desktop viewports
- [ ] Make file upload area touch-friendly
- [ ] Ensure chat scrolls properly on all screen sizes
- [ ] Add collapsible sidebar for document list on mobile
- [ ] Verify citations are readable on small screens

**Validation**: Test on iPhone, iPad, desktop - all features work smoothly

---

### Task 5.2: Loading States & Feedback
- [ ] Add skeleton loaders for chat messages
- [ ] Show "Searching documents..." while processing query
- [ ] Display "Uploading..." with file name during uploads
- [ ] Add success toast notifications for completed actions
- [ ] Implement error toast for failed operations

**Validation**: All async operations show appropriate loading/success/error feedback

---

### Task 5.3: Error Boundary & Fallbacks
- [ ] Create error boundary component for app
- [ ] Add fallback UI for component errors
- [ ] Handle API key missing/invalid gracefully
- [ ] Show friendly message if file search store creation fails
- [ ] Log all errors to console (consider error tracking service in production)

**Validation**: Break API key intentionally, verify friendly error appears

---

### Task 5.4: Documentation
- [ ] Update `README.md` with project overview
- [ ] Add setup instructions (env vars, installation)
- [ ] Document API routes and their parameters
- [ ] Add usage examples with screenshots
- [ ] Include troubleshooting section for common errors

**Validation**: A new developer can follow README and get the app running

---

### Task 5.5: Type Safety & Validation
- [ ] Add Zod schemas for API request/response validation
- [ ] Type all component props with TypeScript interfaces
- [ ] Validate file uploads with type guards
- [ ] Add runtime checks for API response structure
- [ ] Fix all TypeScript warnings/errors

**Validation**: Run `npm run build` with no type errors

---

## Phase 6: Optional Enhancements (Post-MVP)

### Task 6.1: Streaming Responses
- [ ] Update chat API to use streaming
- [ ] Implement `ReadableStream` for SSE responses
- [ ] Update UI to render tokens as they arrive
- [ ] Handle streaming errors gracefully

**Validation**: Send query, verify response appears word-by-word

---

### Task 6.2: Metadata Filtering
- [ ] Add metadata tagging UI during file upload
- [ ] Allow users to set author, category, date tags
- [ ] Implement metadata filter in chat interface
- [ ] Add "Search in specific documents" dropdown
- [ ] Pass metadata_filter to file search API

**Validation**: Tag files with metadata, filter search to specific category

---

### Task 6.3: Advanced Chunking Configuration
- [ ] Add settings panel for chunking parameters
- [ ] Allow users to configure max_tokens_per_chunk
- [ ] Allow users to configure max_overlap_tokens
- [ ] Preview chunking results before import
- [ ] Save chunking preferences per document type

**Validation**: Upload file with custom chunking, verify chunks are created as configured

---

## Dependencies Between Tasks
- Task 1.2 must complete before any API routes are created
- Task 1.3 must complete before Task 2.3 (need store ID to import files)
- Task 2.1-2.4 must complete before Task 3.2 (need uploaded files to query)
- Task 3.2 must complete before Task 4.1 (need API responses to parse citations)
- All Phase 1-4 tasks must complete before Phase 5 polish

## Parallelizable Work
- Task 2.1 (upload UI) and Task 2.2 (upload API) can be developed in parallel
- Task 3.1 (chat UI) and Task 3.2 (chat API) can be developed in parallel
- Task 4.1 (citation parser) and Task 4.2 (citation rendering) can be developed in parallel
- Phase 5 tasks can be worked on concurrently

## Estimated Time
- Phase 1: 4 hours
- Phase 2: 8 hours
- Phase 3: 10 hours
- Phase 4: 6 hours
- Phase 5: 6 hours
- **Total MVP**: ~34 hours (~1 week full-time)
