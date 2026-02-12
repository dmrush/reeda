export interface DocumentMetadata {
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

export interface PageContent {
  id: string;
  documentId: string;
  pageNumber: number;
  text: string;
  paragraphs: Paragraph[];
}

export interface Paragraph {
  id: string;
  index: number;
  text: string;
  startIndex: number;
  endIndex: number;
}

export interface VoiceSettings {
  voiceURI: string | null;
  rate: number;
  pitch: number;
  volume: number;
}
