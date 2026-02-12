
import { describe, it, expect } from 'vitest';
import { splitIntoSentences, normalizeText } from './text-processing';

describe('Text Processing', () => {
  describe('normalizeText', () => {
    it('removes newlines and extra spaces', () => {
      const input = "This is \n a   test.";
      expect(normalizeText(input)).toBe("This is a test.");
    });
  });

  describe('splitIntoSentences', () => {
    it('splits simple sentences', () => {
      const text = "Hello world. How are you?";
      const sentences = splitIntoSentences(text);
      expect(sentences).toEqual(["Hello world.", "How are you?"]);
    });

    it('merges lines within a sentence (The Fix)', () => {
      const text = "This is a sentence\nthat spans two lines.";
      const sentences = splitIntoSentences(text);
      expect(sentences).toEqual(["This is a sentence that spans two lines."]);
    });

    it('handles abbreviations correctly (Mr., Dr.)', () => {
        // Intl.Segmenter handles this well
      const text = "Mr. Smith went to Dr. Jones.";
      const sentences = splitIntoSentences(text);
      expect(sentences).toEqual(["Mr. Smith went to Dr. Jones."]);
    });

    it('handles paragraph breaks (double newline) as separators', () => {
      const text = "Paragraph one.\n\nParagraph two.";
      const sentences = splitIntoSentences(text);
      expect(sentences).toEqual(["Paragraph one.", "Paragraph two."]);
    });
    
    it('handles headers without punctuation', () => {
        // This behavior depends on Intl.Segmenter.
        // Usually "Chapter 1" is a segment if followed by newline.
        const text = "Chapter 1\n\nThe story begins.";
        const sentences = splitIntoSentences(text);
        // Note: splitIntoSentences logic preserves double newline as a break mechanism
        expect(sentences).toContain("The story begins.");
        expect(sentences[0]).toBe("Chapter 1"); 
    });
  });
});
