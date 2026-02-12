## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[Next.js Frontend]
    B --> C[API Routes]
    C --> D[PDF Processing Service]
    C --> E[TTS Service]
    D --> F[PDF.js]
    E --> G[Web Speech API]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "API Layer"
        C
    end
    
    subgraph "Service Layer"
        D
        E
    end
    
    subgraph "External Libraries"
        F
        G
    end
```

## 2. Technology Description

- **Frontend**: Next.js@14 (App Router) + React@18 + Tailwind CSS@3
- **Initialization Tool**: create-next-app
- **Backend**: Next.js API Routes (built-in)
- **PDF Processing**: PDF.js
- **Text-to-Speech**: Web Speech API (fallback to Google TTS)
- **State Management**: React Context + useReducer
- **Storage**: Browser localStorage for caching

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | Home page with PDF upload and recent documents |
| /reader/[id] | Main reading interface with TTS controls |
| /settings | User preferences and voice settings |
| /api/upload | PDF file upload and processing endpoint |
| /api/extract-text | Extract text from PDF pages |
| /api/tts | Generate speech audio from text |

## 4. API definitions

### 4.1 PDF Upload API

```
POST /api/upload
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| file | File | true | PDF file to upload |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Unique document identifier |
| pages | number | Total number of pages |
| size | number | File size in bytes |

### 4.2 Text Extraction API

```
POST /api/extract-text
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| documentId | string | true | Document identifier |
| pageNumber | number | true | Page number to extract |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| text | string | Extracted text content |
| paragraphs | array | Array of paragraph objects |

### 4.3 Text-to-Speech API

```
POST /api/tts
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| text | string | true | Text to convert to speech |
| voice | string | false | Voice type (male/female) |
| speed | number | false | Speech rate (0.5-2.0) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| audioUrl | string | URL to generated audio file |
| duration | number | Audio duration in seconds |

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client Request] --> B[API Route Handler]
    B --> C[Validation Layer]
    C --> D[Service Layer]
    D --> E[PDF Processing]
    D --> F[TTS Generation]
    E --> G[File System]
    F --> H[Audio Cache]
    
    subgraph "Request Processing"
        B
        C
    end
    
    subgraph "Business Logic"
        D
    end
    
    subgraph "External Services"
        E
        F
    end
    
    subgraph "Storage"
        G
        H
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    DOCUMENT ||--o{ PAGE : contains
    PAGE ||--o{ PARAGRAPH : has
    DOCUMENT {
        string id PK
        string filename
        number totalPages
        number fileSize
        date uploadDate
        string uploadStatus
    }
    PAGE {
        string id PK
        string documentId FK
        number pageNumber
        string textContent
        number paragraphCount
    }
    PARAGRAPH {
        string id PK
        string pageId FK
        number paragraphIndex
        string text
        number startIndex
        number endIndex
    }
```

### 6.2 Data Definition Language

Document metadata storage (browser localStorage):

```javascript
// Document metadata structure
interface DocumentMetadata {
  id: string;
  filename: string;
  totalPages: number;
  fileSize: number;
  uploadDate: string;
  lastReadPosition: {
    page: number;
    paragraph: number;
  };
  readingProgress: number;
}

// Page content structure
interface PageContent {
  id: string;
  documentId: string;
  pageNumber: number;
  text: string;
  paragraphs: Paragraph[];
}

// Paragraph structure
interface Paragraph {
  id: string;
  index: number;
  text: string;
  startIndex: number;
  endIndex: number;
}
```

## 7. Component Architecture

### 7.1 Core Components

- **PdfUploader**: Handles file upload with drag-and-drop support
- **TextReader**: Displays extracted text with paragraph highlighting
- **PlaybackControls**: Audio playback interface with mobile-friendly buttons
- **VoiceSettings**: Voice selection and speed controls
- **ProgressIndicator**: Reading progress and page navigation

### 7.2 Custom Hooks

- **usePdfParser**: PDF text extraction and processing
- **useTextToSpeech**: TTS integration with voice management
- **useReadingProgress**: Track and save reading position
- **useAudioPlayer**: Audio playback control and state management

## 8. Performance Optimization

- **Lazy Loading**: PDF pages load on-demand
- **Text Caching**: Extracted text stored in browser cache
- **Audio Preloading**: Next paragraph audio pre-generated
- **Code Splitting**: Dynamic imports for heavy libraries
- **Image Optimization**: Next.js Image component for thumbnails