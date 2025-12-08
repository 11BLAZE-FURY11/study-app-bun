# File Upload Capability

## ADDED Requirements

### Requirement: File Upload Interface MUST be Provided
The system SHALL provide users the ability to upload document files through a web interface with visual feedback.

#### Scenario: User uploads a PDF document
**Given** a user is on the RAG chat page  
**When** they drag and drop a PDF file or click to browse and select a file  
**Then** the file upload begins with a progress bar showing percentage completion  
**And** upon successful upload, the file appears in a "Uploaded Documents" list  
**And** the file is automatically processed and indexed in the file search store

#### Scenario: User uploads multiple files simultaneously
**Given** a user has selected 3 PDF files for upload  
**When** they initiate the upload  
**Then** all 3 files upload in parallel with individual progress indicators  
**And** each file shows its status (uploading, processing, completed, failed)  
**And** failed uploads display a specific error message with retry option

#### Scenario: User attempts to upload an unsupported file type
**Given** a user tries to upload a .mp4 video file  
**When** the file is selected  
**Then** the system displays an error message "Unsupported file type. Please upload PDF, TXT, or DOCX files."  
**And** the file is not uploaded or sent to the API

### Requirement: File Size Validation MUST be Enforced
The system SHALL validate file sizes before upload to prevent API errors and excessive costs.

#### Scenario: User uploads a file within size limits
**Given** a user selects a 10MB PDF file  
**When** the upload is initiated  
**Then** the file uploads successfully without warnings  
**And** the file is processed normally

#### Scenario: User attempts to upload a file exceeding size limit
**Given** a user selects a 100MB PDF file  
**When** they attempt to upload  
**Then** the system displays "File size exceeds 50MB limit. Please upload a smaller file."  
**And** the upload is prevented before any API call is made

### Requirement: Resumable Upload Support MUST be Implemented
Large file uploads SHALL use resumable upload protocol to handle network interruptions gracefully.

#### Scenario: Upload interrupted and resumed
**Given** a user is uploading a 30MB PDF file  
**When** the network connection is lost at 50% progress  
**Then** the system detects the interruption and displays "Upload paused - reconnecting..."  
**And** when connection is restored, the upload resumes from 50%  
**And** the user does not need to restart the upload from the beginning

### Requirement: File Metadata Management MUST Track File Information
Uploaded files SHALL store metadata for display and filtering purposes.

#### Scenario: File metadata captured during upload
**Given** a user uploads "quarterly-report-q3-2024.pdf"  
**When** the upload completes  
**Then** the system stores metadata including:
- Original filename: "quarterly-report-q3-2024.pdf"
- MIME type: "application/pdf"
- File size: "2.4 MB"
- Upload timestamp: "2024-12-08T10:30:00Z"
- Display name: "quarterly-report-q3-2024.pdf"  
**And** this metadata is retrievable for display in the UI

### Requirement: Chunking Configuration MUST be Applied
Files SHALL be chunked appropriately for optimal retrieval performance.

#### Scenario: Default chunking applied to uploaded file
**Given** a user uploads a 100-page PDF document  
**When** the file is imported into the file search store  
**Then** the system applies default chunking configuration:
- max_tokens_per_chunk: 200
- max_overlap_tokens: 20  
**And** the file is split into retrievable chunks automatically  
**And** chunk boundaries respect word boundaries (white_space_config)

## Technical Notes
- Use `@google/genai` SDK's `files.upload()` method
- Implement resumable upload for files > 10MB using `X-Goog-Upload-Protocol: resumable`
- Store file references returned by the API (file.uri, file.name)
- Validate MIME types on both client and server side
- Use FormData for file upload in Next.js API routes
