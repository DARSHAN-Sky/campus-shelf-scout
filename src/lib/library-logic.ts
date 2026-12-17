import { libraryCatalog, libraryZones, type LibraryBook, type LibraryZone } from "./library-data";
import type { BookRequest } from "./academic-data";

const abbreviationExpansions = [
  ["cnn", "convolutional neural network"],
  ["nlp", "natural language processing"],
  ["ml", "machine learning"],
  ["cv", "computer vision"],
  ["dsa", "data structures algorithms"],
] as const;

const stopWords = new Set([
  "a",
  "about",
  "and",
  "are",
  "as",
  "at",
  "book",
  "books",
  "by",
  "course",
  "for",
  "from",
  "i",
  "in",
  "into",
  "is",
  "me",
  "of",
  "on",
  "or",
  "please",
  "recommend",
  "the",
  "to",
  "with",
]);

export interface RankedBook {
  book: LibraryBook;
  score: number;
}

export type ZoneRecommendation =
  | { kind: "stay"; occupancyPercent: number }
  | { kind: "move"; occupancyPercent: number; destination: LibraryZone };

export function expandAbbreviations(text: string): string {
  return abbreviationExpansions.reduce(
    (expanded, [shortForm, fullForm]) =>
      expanded.replace(new RegExp(`\\b${shortForm}\\b`, "gi"), fullForm),
    text,
  );
}

function tokenize(text: string): string[] {
  const expandedText = expandAbbreviations(text).toLocaleLowerCase("en");
  return (expandedText.match(/[a-z0-9]+/g) ?? [])
    .map((token) => (token.length > 4 && token.endsWith("s") ? token.slice(0, -1) : token))
    .filter((token) => !stopWords.has(token));
}

function createTermFrequencies(tokens: string[]): Map<string, number> {
  const frequencies = new Map<string, number>();
  for (const token of tokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
  return frequencies;
}

function createTfIdfVector(
  tokens: string[],
  documentFrequencies: Map<string, number>,
  documentCount: number,
): Map<string, number> {
  const frequencies = createTermFrequencies(tokens);
  const vector = new Map<string, number>();
  for (const [term, frequency] of frequencies) {
    const inverseDocumentFrequency = Math.log((documentCount + 1) / ((documentFrequencies.get(term) ?? 0) + 1)) + 1;
    vector.set(term, (1 + Math.log(frequency)) * inverseDocumentFrequency);
  }
  return vector;
}

function cosineSimilarity(left: Map<string, number>, right: Map<string, number>): number {
  let dotProduct = 0;
  let leftLengthSquared = 0;
  let rightLengthSquared = 0;

  for (const value of left.values()) leftLengthSquared += value * value;
  for (const value of right.values()) rightLengthSquared += value * value;
  for (const [term, value] of left) dotProduct += value * (right.get(term) ?? 0);

  if (leftLengthSquared === 0 || rightLengthSquared === 0) return 0;
  return dotProduct / (Math.sqrt(leftLengthSquared) * Math.sqrt(rightLengthSquared));
}

export function rankBooks(query: string, books: LibraryBook[] = libraryCatalog): RankedBook[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return books.map((book) => ({ book, score: 0 }));

  const documents = books.map((book) =>
    tokenize(`${book.title} ${book.author} ${book.courseCode} ${book.topics.join(" ")} ${book.shelf}`),
  );
  const documentFrequencies = new Map<string, number>();
  for (const tokens of documents) {
    for (const term of new Set(tokens)) {
      documentFrequencies.set(term, (documentFrequencies.get(term) ?? 0) + 1);
    }
  }

  const queryVector = createTfIdfVector(queryTokens, documentFrequencies, documents.length);
  return books
    .map((book, index) => {
      const documentTokens = documents[index] ?? [];
      const documentVector = createTfIdfVector(documentTokens, documentFrequencies, documents.length);
      return { book, score: cosineSimilarity(queryVector, documentVector) };
    })
    .sort((left, right) => right.score - left.score);
}

export function extractSyllabusTopics(text: string): string[] {
  const syllabusTerms = new Set(tokenize(text));
  const topicCandidates = new Map<string, { label: string; overlap: number; size: number }>();

  for (const book of libraryCatalog) {
    for (const topic of book.topics) {
      const topicTerms = [...new Set(tokenize(topic))];
      const overlap = topicTerms.filter((term) => syllabusTerms.has(term)).length;
      if (overlap === 0) continue;
      const key = topic.toLocaleLowerCase("en");
      const existing = topicCandidates.get(key);
      if (!existing || overlap / topicTerms.length > existing.overlap / existing.size) {
        topicCandidates.set(key, { label: topic, overlap, size: topicTerms.length });
      }
    }
  }

  return [...topicCandidates.values()]
    .filter((topic) => topic.overlap / topic.size >= 0.6)
    .sort((left, right) => right.overlap / right.size - left.overlap / left.size)
    .slice(0, 8)
    .map((topic) => topic.label);
}

export function getZoneRecommendation(
  currentZone: LibraryZone,
  occupiedSeats: number,
  capacity: number,
): ZoneRecommendation {
  const occupancyPercent = capacity > 0 ? Math.round((occupiedSeats / capacity) * 100) : 0;
  if (occupancyPercent < 80) return { kind: "stay", occupancyPercent };

  let destination: LibraryZone | undefined;
  for (const zone of libraryZones) {
    if (zone.id === currentZone.id) continue;
    if (!destination || zone.baselineOccupancy < destination.baselineOccupancy) destination = zone;
  }

  return destination
    ? { kind: "move", occupancyPercent, destination }
    : { kind: "stay", occupancyPercent };
}

export function shouldShowEbookFallback(physicalCopiesAvailable: number, ebookAvailable: boolean): boolean {
  return physicalCopiesAvailable === 0 && ebookAvailable;
}

export function simulatePhysicalCheckout(physicalCopiesAvailable: number): number {
  return Math.max(0, Math.floor(physicalCopiesAvailable) - 1);
}

export function sortBookRequests(requests: BookRequest[]): BookRequest[] {
  return [...requests].sort((left, right) => right.votes - left.votes);
}

export function extendMembershipExpiry(expiry: string): string {
  const next = new Date(expiry);
  const month = next.getUTCMonth();
  next.setUTCFullYear(next.getUTCFullYear() + 1);
  if (next.getUTCMonth() !== month) next.setUTCDate(0);
  return next.toISOString();
}

export function recommendFromLoans(borrowedIds: string[]): LibraryBook[] {
  const loans = libraryCatalog.filter((book) => borrowedIds.includes(book.id));
  const query = loans.flatMap((book) => [book.courseCode, ...book.topics]).join(" ");
  return rankBooks(query, libraryCatalog.filter((book) => !borrowedIds.includes(book.id)))
    .filter((match) => match.score > 0).slice(0, 3).map((match) => match.book);
}

export function upvoteRequest(requests: BookRequest[], votedIds: string[], id: string): { requests: BookRequest[]; votedIds: string[] } {
  if (votedIds.includes(id) || !requests.some((request) => request.id === id)) return { requests, votedIds };
  return { requests: requests.map((request) => request.id === id ? { ...request, votes: request.votes + 1 } : request), votedIds: [...votedIds, id] };
}

export function createSeatMap(capacity: number, occupiedSeats: number, seed = 0): boolean[] {
  const safeCapacity = Math.max(0, Math.floor(capacity));
  const safeOccupied = Math.min(safeCapacity, Math.max(0, Math.floor(occupiedSeats)));
  const seatOrder = Array.from({ length: safeCapacity }, (_, index) => index).sort(
    (left, right) =>
      Math.sin((left + 1) * 17.31 + seed * 5.17) - Math.sin((right + 1) * 17.31 + seed * 5.17),
  );
  const occupiedIndexes = new Set(seatOrder.slice(0, safeOccupied));
  return Array.from({ length: safeCapacity }, (_, index) => occupiedIndexes.has(index));
}