
/**
 * Clean text by replacing newlines and multiple spaces with a single space.
 * This is crucial for TTS to avoid pausing at line breaks.
 */
export function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Split text into sentences using Intl.Segmenter (if available) or a robust regex.
 * Ensures that "Mr.", "Dr.", etc. are not treated as sentence endings.
 * Also normalizes whitespace within each sentence.
 */
export function splitIntoSentences(text: string): string[] {
  if (!text) return [];

  // Handle paragraph breaks first
  const preserverParagraphs = text.replace(/\n\n+/g, 'THIS_IS_A_PARAGRAPH_BREAK');
  const mergedLines = preserverParagraphs.replace(/\n/g, ' ');
  const restored = mergedLines.replace(/THIS_IS_A_PARAGRAPH_BREAK/g, '\n');
  
  let sentences: string[] = [];

  // Check for Intl.Segmenter support
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    try {
        const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });
        const segments = segmenter.segment(restored);
        for (const segment of segments) {
            const clean = normalizeText(segment.segment);
            if (clean.length > 0) {
                sentences.push(clean);
            }
        }
        return sentences;
    } catch (e) {
        console.warn("Intl.Segmenter failed, falling back to regex", e);
        sentences = []; // Reset
        useRegexFallback(restored, sentences);
    }
  } else {
    useRegexFallback(restored, sentences);
  }

  return sentences;
}

function useRegexFallback(text: string, sentences: string[]) {
    // Robust Regex Fallback using token replacement
    
    let tempText = text;
    
    // 1. Protect common abbreviations
    const abbrevs = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.', 'Sr.', 'Jr.', 'St.', 'vs.', 'etc.', 'e.g.', 'i.e.'];
    abbrevs.forEach(abbr => {
        // Escape dot for regex
        const escaped = abbr.replace('.', '\\.');
        // Replace "Mr. " with "Mr{{DOT}} "
        // Use word boundary to avoid matching inside words (though less likely with dot)
        // Case insensitive match
        const regex = new RegExp(`\\b${escaped}`, 'gi');
        tempText = tempText.replace(regex, (match) => match.replace('.', '{{DOT}}'));
    });
    
    // 2. Split by sentence terminators
    // Match (. ! ?) followed by space or end of string
    // We want to keep the punctuation with the sentence.
    // split(/([.!?]+(?:\s+|$))/) splits and captures delimiters.
    
    const parts = tempText.split(/([.!?]+(?:\s+|$))/);
    let current = "";
    
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        
        // If part is a delimiter, append to current and push
        if (/[.!?]+(?:\s+|$)/.test(part)) {
            current += part;
            const clean = normalizeText(current.replace(/{{DOT}}/g, '.'));
            if (clean.length > 0) sentences.push(clean);
            current = "";
        } else {
            current += part;
        }
    }
    
    // 3. Handle remaining text
    if (current.trim().length > 0) {
        const clean = normalizeText(current.replace(/{{DOT}}/g, '.'));
        if (clean.length > 0) sentences.push(clean);
    }
}
