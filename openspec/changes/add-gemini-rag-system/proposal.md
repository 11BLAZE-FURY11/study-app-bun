# Add Gemini RAG System

## Why
Users need to query their documents using natural language but lack an effective way to get AI-powered answers grounded in their specific content with source citations.

## Summary
Implement a production-ready Retrieval-Augmented Generation (RAG) system using Google's Gemini API with file search capabilities. This system will enable users to upload documents (PDF, TXT, DOCX), ask questions, and receive AI-generated answers grounded in their uploaded content with full citation tracking.

## Motivation
Users need to interact with their documents using natural language queries. Traditional keyword search is limited, and manually reading through large document collections is time-consuming. A RAG system powered by Gemini's file search provides:

- **Semantic Search**: Find relevant information based on meaning, not just keywords
- **Grounded Responses**: AI answers backed by specific document citations
- **Multi-Document Query**: Ask questions across multiple uploaded files simultaneously
- **Source Transparency**: See exactly which documents and passages informed each answer

## Goals
1. Enable users to upload and manage documents in a file search store
2. Provide a conversational chat interface for asking questions about uploaded documents
3. Display AI-generated responses with inline citations showing source documents
4. Support multiple file formats (PDF, TXT, DOCX) with automatic chunking and indexing
5. Implement file metadata filtering for refined searches (e.g., by author, date, category)
6. Create a responsive, modern UI with real-time feedback during file uploads and queries

## Non-Goals
- User authentication/authorization (phase 1 - single global store)
- File versioning or history tracking
- Real-time collaborative editing
- Custom embedding models (use Gemini's built-in embeddings)
- On-premise deployment (cloud-based via Gemini API only)

## Scope

### In Scope
- Next.js API routes for Gemini integration
- Chat UI with file upload component
- File search store management (create, list, delete)
- Document upload with progress tracking and chunking configuration
- RAG-powered question answering with citation rendering
- Error handling and validation for file uploads and API calls
- Environment configuration for Gemini API key

### Out of Scope
- Multi-user support with per-user file stores
- Advanced file preprocessing (OCR, image extraction)
- Custom chunking algorithms beyond Gemini's white_space_config
- Streaming responses (phase 1 uses complete responses)
- Export/download of chat history

## Success Criteria
1. Users can upload PDF/TXT files up to 50MB with visual progress feedback
2. Files are automatically chunked and indexed in the file search store
3. Users can ask questions and receive responses within 5 seconds for typical queries
4. Responses include at least one citation when relevant content is found
5. Citations are clickable and highlight the source document/passage
6. The system handles upload failures gracefully with clear error messages
7. All API errors are logged and displayed user-friendly messages

## Dependencies
- `@google/genai` SDK (latest version)
- Gemini API key with file upload and generation permissions
- Next.js 16+ with App Router
- React 19+ for UI components
- TypeScript for type safety

## Timeline Estimate
- **Week 1**: API routes, file upload infrastructure, file search store management
- **Week 2**: Chat UI, RAG integration, citation display
- **Week 3**: Error handling, testing, polish, documentation

## Risks & Mitigations
| Risk | Impact | Mitigation |
|------|--------|------------|
| Gemini API rate limits | High | Implement exponential backoff, show queue status to users |
| Large file upload failures | Medium | Use resumable upload protocol, chunked uploads with retry logic |
| Inconsistent citation quality | Medium | Validate grounding_metadata, fallback messaging when citations unavailable |
| API key exposure | High | Store in environment variables, never expose in client-side code |

## Alternatives Considered
1. **OpenAI Assistants API**: More mature ecosystem but higher cost and vendor lock-in
2. **LangChain + Vector DB (Pinecone/Weaviate)**: More control but significantly more complex setup
3. **Gemini REST API**: Considered but SDK provides better TypeScript support and error handling
4. **Local embeddings (Ollama)**: No API costs but requires infrastructure and maintenance

**Decision**: Gemini File Search API provides the best balance of simplicity, cost-effectiveness, and built-in citation tracking without managing vector databases.

## Open Questions
- Should we implement file metadata tagging in phase 1 or defer to phase 2?
- What's the maximum number of files per store we should support initially?
- Should chunking configuration be exposed to users or kept as sensible defaults?

**Resolution**: 
- Start with basic metadata (filename, upload date, mime type) - custom tags in phase 2
- Support up to 100 files per store initially (Gemini API limit permitting)
- Use default chunking (200 tokens/chunk, 20 token overlap) - expose config in phase 2
