# Citation Display Capability

## ADDED Requirements

### Requirement: Citation Rendering MUST Show Document Sources
AI responses SHALL display citations showing which documents were used to generate the answer.

#### Scenario: Response with inline citations
**Given** the AI generates a response using 2 document passages  
**When** the response is displayed  
**Then** citations appear as superscript numbers in the text (e.g., "Revenue increased[1]")  
**And** a "Sources" section appears below the response  
**And** the sources section lists both cited documents with titles and page references

#### Scenario: Citation click interaction
**Given** a response contains a citation [1] linked to "quarterly-report.pdf"  
**When** a user clicks on [1]  
**Then** the citation highlights or expands  
**And** shows a preview of the relevant passage from the source document  
**And** displays metadata: document name, page number (if available), upload date

#### Scenario: Multiple citations from same document
**Given** a response references 3 different passages from "sales-data.pdf"  
**When** the response is rendered  
**Then** each passage has its own citation number [1], [2], [3]  
**And** the sources section shows "sales-data.pdf" once  
**And** lists all 3 passage excerpts under that document name

### Requirement: Grounding Metadata Parsing MUST Extract Citation Information
The system SHALL extract and display citation information from Gemini's grounding metadata.

#### Scenario: Grounding metadata available
**Given** the API returns grounding metadata in the response:
```json
{
  "groundingMetadata": {
    "citations": [
      {
        "startIndex": 0,
        "endIndex": 25,
        "uri": "fileSearchStores/store123/files/file456",
        "title": "Q3 Report.pdf"
      }
    ]
  }
}
```  
**When** the response is processed  
**Then** the citation is extracted and mapped to the text range (characters 0-25)  
**And** a superscript [1] is inserted after the text range  
**And** the source "Q3 Report.pdf" is added to the sources list

#### Scenario: No grounding metadata returned
**Given** the API response has no `groundingMetadata` or it's empty  
**When** the response is displayed  
**Then** no citation numbers appear in the text  
**And** a note displays "This response was generated from the model's general knowledge, not your documents."  
**And** no sources section is shown

### Requirement: Source Document Linking MUST Enable Access to Original Files
Citations SHALL link back to the original uploaded document when possible.

#### Scenario: User clicks source document link
**Given** a citation references "annual-report-2024.pdf"  
**When** the user clicks on the document name in the sources section  
**Then** if the document is viewable in-browser (PDF), it opens in a new tab  
**And** if the document is not viewable, a download is initiated  
**And** the specific page or section is highlighted if page info is available

### Requirement: Citation Accuracy Indication MUST Show Confidence Levels
The UI SHALL indicate citation confidence when available from the API.

#### Scenario: High confidence citation
**Given** a citation has high grounding strength (if provided by API)  
**When** displayed in the sources section  
**Then** the citation shows a green checkmark icon  
**And** tooltip on hover says "High confidence - strong match found"

#### Scenario: Low confidence or partial match
**Given** a citation has lower confidence or is a partial match  
**When** displayed  
**Then** the citation shows a yellow warning icon  
**And** tooltip says "Partial match - verify information in source"

### Requirement: Citation Excerpt Display MUST Show Relevant Passages
Sources SHALL show relevant text excerpts from the cited documents.

#### Scenario: Source excerpt shown in sources panel
**Given** a citation references a specific passage  
**When** the sources section is rendered  
**Then** each source displays a text excerpt (up to 200 characters)  
**And** the excerpt shows the relevant passage with "..." for truncation  
**And** the excerpt includes highlighting of the most relevant keywords

#### Scenario: No excerpt available
**Given** the API doesn't provide passage text in metadata  
**When** the source is displayed  
**Then** the source shows document name and upload date only  
**And** no excerpt text is shown  
**And** a note says "Click to view full document"

### Requirement: Citation Count Display MUST Indicate Number of Sources
The UI SHALL show how many sources were used for each response.

#### Scenario: Multiple sources used
**Given** a response uses 4 different documents  
**When** the response is displayed  
**Then** a badge shows "4 sources used" above the sources section  
**And** the badge is clickable to expand/collapse the sources panel

#### Scenario: Single source used
**Given** a response uses only 1 document  
**When** displayed  
**Then** a badge shows "1 source used"  
**And** the single source is displayed by default without collapse

## Technical Notes
- Parse `response.candidates[0].groundingMetadata.citations` array
- Map `startIndex` and `endIndex` to text positions for superscript insertion
- Store citation data in React state alongside message content
- Use `uri` field to link back to file references
- Implement collapsible sources section for mobile responsiveness
- Style citations with distinct colors/highlighting for readability
- Consider using a tooltip library (e.g., Radix UI) for citation previews
