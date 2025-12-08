# File Search Store Management Capability

## ADDED Requirements

### Requirement: File Search Store Initialization MUST be Automatic
The system SHALL create and manage a file search store for organizing uploaded documents.

#### Scenario: Application initializes file search store on first run
**Given** the application is starting for the first time  
**When** no file search store exists  
**Then** the system creates a new file search store named "RAG Document Store"  
**And** the store resource name is saved to application state/database  
**And** subsequent requests use the existing store

#### Scenario: Application connects to existing file search store
**Given** a file search store already exists with ID "fileSearchStores/abc123"  
**When** the application starts  
**Then** the system retrieves the existing store by ID  
**And** no new store is created  
**And** uploaded files are added to the existing store

### Requirement: File Import to Store MUST be Completed
Files uploaded to the Gemini API SHALL be imported into the file search store for indexing.

#### Scenario: Newly uploaded file imported to store
**Given** a user successfully uploaded "report.pdf" to Gemini Files API  
**And** the file has URI "files/xyz789"  
**When** the import operation is triggered  
**Then** the system calls `fileSearchStores.importFile()` with the file URI  
**And** an import operation is created and tracked  
**And** the system polls the operation status until completion  
**And** when operation.done === true, the file is searchable in the store

#### Scenario: Import operation fails
**Given** a file import operation is in progress  
**When** the operation fails with an error  
**Then** the system logs the error details  
**And** displays to the user "Failed to index document: [error reason]"  
**And** the file is marked as "Upload failed" in the UI  
**And** the user is offered a "Retry" option

### Requirement: Store File Listing MUST Display All Documents
The system SHALL provide users the ability to view all documents currently in the file search store.

#### Scenario: User views uploaded documents list
**Given** the file search store contains 5 documents  
**When** the user loads the chat page  
**Then** all 5 documents are displayed in a sidebar or panel  
**And** each document shows:
- Display name
- File size
- Upload date
- Status (indexed, processing, failed)  
**And** documents are sorted by upload date (newest first)

### Requirement: File Deletion from Store MUST be Supported
The system SHALL provide users the ability to remove documents from the file search store.

#### Scenario: User deletes a document
**Given** the file search store contains "old-report.pdf"  
**When** the user clicks the delete icon next to "old-report.pdf"  
**Then** a confirmation dialog appears "Are you sure you want to delete this document?"  
**And** if confirmed, the file is removed from the file search store  
**And** the file is also deleted from Gemini Files API  
**And** the document no longer appears in the uploaded documents list  
**And** the document is no longer searchable in future queries

### Requirement: Store Capacity Management MUST be Enforced
The system SHALL handle file search store capacity limits gracefully.

#### Scenario: Store approaching capacity limit
**Given** the file search store contains 95 documents (approaching 100 limit)  
**When** a user uploads another document  
**Then** the upload succeeds  
**And** a warning message displays "Store is at 96/100 documents. Consider deleting old files."

#### Scenario: Store at capacity
**Given** the file search store contains 100 documents  
**When** a user attempts to upload another document  
**Then** the upload is blocked  
**And** an error message displays "Document store is full (100/100). Please delete old documents before uploading new ones."  
**And** the user can navigate to the documents list to delete files

## Technical Notes
- Use `fileSearchStores.create()` to initialize the store
- Store the file search store name in environment variable or database for persistence
- Use `fileSearchStores.importFile()` with polling loop to track import status
- Implement exponential backoff for operation polling (start at 1s, max 5s intervals)
- Cache file list to reduce API calls, refresh on upload/delete
- File deletion should cascade: delete from store, then delete from Files API
