// Local Extractive Summarization Engine (TextRank algorithm)
// This is 100% free, unlimited, and runs entirely locally without any external APIs.

const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't", "as", "at", 
  "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't", "cannot", "could", 
  "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few", "for", 
  "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", 
  "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm", 
  "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", 
  "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", 
  "ourselves", "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", 
  "so", "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there", 
  "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too", 
  "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't", 
  "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's", 
  "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself", 
  "yourselves", "like", "just", "um", "uh", "so", "basically", "actually", "well", "right"
]);

function tokenize(sentence: string): string[] {
  return sentence.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 0 && !STOP_WORDS.has(word));
}

function calculateSimilarity(tokens1: string[], tokens2: string[]): number {
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);
  let intersection = 0;
  set1.forEach(word => {
    if (set2.has(word)) intersection++;
  });
  return intersection / (Math.log(tokens1.length) + Math.log(tokens2.length) + 1);
}

export function generateSummary(text: string, numSentences: number = 3): string {
  if (!text || text.trim().length === 0) return "No text provided.";
  
  // Split into sentences using punctuation boundaries
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const cleanedSentences = sentences.map(s => s.trim()).filter(s => s.length > 5);

  if (cleanedSentences.length <= numSentences) {
    return `(Transcript is too short to summarize. Showing full text):\n\n${cleanedSentences.join(" ")}`;
  }

  // Tokenize all sentences
  const tokenizedSentences = cleanedSentences.map(tokenize);

  // Build similarity matrix
  const n = cleanedSentences.length;
  const similarityMatrix = Array(n).fill(0).map(() => Array(n).fill(0));
  
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        similarityMatrix[i][j] = calculateSimilarity(tokenizedSentences[i], tokenizedSentences[j]);
      }
    }
  }

  // TextRank Algorithm (PageRank over sentences)
  const d = 0.85; // damping factor
  let scores = Array(n).fill(1);
  const iterations = 10;

  for (let iter = 0; iter < iterations; iter++) {
    const newScores = Array(n).fill(1 - d);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && similarityMatrix[i][j] > 0) {
          const sumOfJLinks = similarityMatrix[j].reduce((a, b) => a + b, 0);
          if (sumOfJLinks > 0) {
            newScores[i] += d * (similarityMatrix[j][i] / sumOfJLinks) * scores[j];
          }
        }
      }
    }
    scores = newScores;
  }

  // Get top N scoring sentences, keeping their original chronological order
  const scoredSentences = cleanedSentences.map((sentence, index) => ({
    sentence,
    score: scores[index],
    index
  }));

  scoredSentences.sort((a, b) => b.score - a.score);
  
  const topSentences = scoredSentences.slice(0, numSentences);
  topSentences.sort((a, b) => a.index - b.index);

  return topSentences.map(s => s.sentence).join(" ");
}
