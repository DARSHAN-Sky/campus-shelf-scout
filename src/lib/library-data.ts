export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  courseCode: string;
  topics: string[];
  shelf: string;
  physicalCopiesAvailable: number;
  totalCopies: number;
  ebookAvailable: boolean;
  ebookFormat: "PDF" | "EPUB";
  ebookSize: string;
  ebookPreviewUrl: string;
  ebookDownloadUrl: string;
}

function createBook(
  book: Omit<LibraryBook, "ebookPreviewUrl" | "ebookDownloadUrl">,
): LibraryBook {
  return { ...book, ebookFormat: "PDF", ebookSize: "1 KB sample", ebookPreviewUrl: "/sample-ebook.pdf", ebookDownloadUrl: "/sample-ebook.pdf" };
}

export const libraryCatalog: LibraryBook[] = [
  createBook({
    id: "ai-modern-approach",
    title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart Russell & Peter Norvig",
    courseCode: "AIML 301",
    topics: ["search", "knowledge representation", "planning", "machine learning"],
    shelf: "Floor 1 · Rack A3",
    physicalCopiesAvailable: 3,
    totalCopies: 5,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "18.4 MB",
  }),
  createBook({
    id: "hands-on-ml",
    title: "Hands-On Machine Learning",
    author: "Aurélien Géron",
    courseCode: "AIML 302",
    topics: ["supervised learning", "neural networks", "CNN", "model evaluation"],
    shelf: "Floor 1 · Rack A4",
    physicalCopiesAvailable: 2,
    totalCopies: 4,
    ebookAvailable: true,
    ebookFormat: "EPUB",
    ebookSize: "12.8 MB",
  }),
  createBook({
    id: "deep-learning-python",
    title: "Deep Learning with Python",
    author: "François Chollet",
    courseCode: "AIML 304",
    topics: ["neural networks", "computer vision", "CNN", "deep learning"],
    shelf: "Floor 1 · Rack B1",
    physicalCopiesAvailable: 1,
    totalCopies: 3,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "14.2 MB",
  }),
  createBook({
    id: "computer-vision-algorithms",
    title: "Computer Vision: Algorithms and Applications",
    author: "Richard Szeliski",
    courseCode: "CV 301",
    topics: ["image processing", "feature extraction", "stereo vision", "object recognition"],
    shelf: "Floor 2 · Rack C2",
    physicalCopiesAvailable: 2,
    totalCopies: 3,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "22.1 MB",
  }),
  createBook({
    id: "deep-learning-computer-vision",
    title: "Deep Learning for Vision Systems",
    author: "Mohamed Elgendy",
    courseCode: "CV 302",
    topics: ["CNN", "object detection", "image segmentation", "transfer learning"],
    shelf: "Floor 2 · Rack C4",
    physicalCopiesAvailable: 2,
    totalCopies: 2,
    ebookAvailable: true,
    ebookFormat: "EPUB",
    ebookSize: "16.7 MB",
  }),
  createBook({
    id: "speech-language-processing",
    title: "Speech and Language Processing",
    author: "Daniel Jurafsky & James H. Martin",
    courseCode: "NLP 401",
    topics: ["natural language processing", "language models", "tokenization", "embeddings"],
    shelf: "Floor 2 · Rack D1",
    physicalCopiesAvailable: 1,
    totalCopies: 4,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "11.5 MB",
  }),
  createBook({
    id: "nlp-python",
    title: "Natural Language Processing with Python",
    author: "Steven Bird, Ewan Klein & Edward Loper",
    courseCode: "NLP 301",
    topics: ["natural language processing", "text classification", "corpora", "tagging"],
    shelf: "Floor 2 · Rack D2",
    physicalCopiesAvailable: 0,
    totalCopies: 2,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "8.9 MB",
  }),
  createBook({
    id: "introduction-algorithms",
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen et al.",
    courseCode: "DSA 201",
    topics: ["data structures", "sorting", "graphs", "dynamic programming"],
    shelf: "Floor 1 · Rack E1",
    physicalCopiesAvailable: 4,
    totalCopies: 6,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "20.3 MB",
  }),
  createBook({
    id: "data-structures-analysis",
    title: "Data Structures and Algorithm Analysis",
    author: "Mark Allen Weiss",
    courseCode: "DSA 202",
    topics: ["data structures", "linked lists", "trees", "hashing"],
    shelf: "Floor 1 · Rack E3",
    physicalCopiesAvailable: 2,
    totalCopies: 3,
    ebookAvailable: true,
    ebookFormat: "EPUB",
    ebookSize: "9.6 MB",
  }),
  createBook({
    id: "math-machine-learning",
    title: "Mathematics for Machine Learning",
    author: "Deisenroth, Faisal & Ong",
    courseCode: "MAT 401",
    topics: ["linear algebra", "calculus", "probability", "optimization"],
    shelf: "Floor 1 · Rack F2",
    physicalCopiesAvailable: 2,
    totalCopies: 3,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "13.1 MB",
  }),
  createBook({
    id: "pattern-recognition",
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    courseCode: "AIML 401",
    topics: ["Bayesian methods", "regression", "classification", "clustering"],
    shelf: "Floor 2 · Rack B3",
    physicalCopiesAvailable: 1,
    totalCopies: 2,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "19.8 MB",
  }),
  createBook({
    id: "probability-statistics",
    title: "Probability and Statistics for Engineering",
    author: "Jay L. Devore",
    courseCode: "MAT 201",
    topics: ["probability", "distributions", "statistical inference", "hypothesis testing"],
    shelf: "Floor 1 · Rack F4",
    physicalCopiesAvailable: 3,
    totalCopies: 3,
    ebookAvailable: true,
    ebookFormat: "EPUB",
    ebookSize: "10.4 MB",
  }),
  createBook({
    id: "dbms",
    title: "Database System Concepts",
    author: "Silberschatz, Korth & Sudarshan",
    courseCode: "CS 301",
    topics: ["DBMS", "SQL", "normalization", "transactions"],
    shelf: "Floor 2 · Rack B1",
    physicalCopiesAvailable: 4,
    totalCopies: 6,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "1 KB sample",
  }),
  createBook({
    id: "os",
    title: "Operating System Concepts",
    author: "Silberschatz, Galvin & Gagne",
    courseCode: "CS 302",
    topics: ["operating systems", "process scheduling", "memory management", "deadlock"],
    shelf: "Floor 2 · Rack B2",
    physicalCopiesAvailable: 2,
    totalCopies: 5,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "1 KB sample",
  }),
  createBook({
    id: "networks",
    title: "Computer Networking: A Top-Down Approach",
    author: "James Kurose & Keith Ross",
    courseCode: "CS 303",
    topics: ["computer networks", "TCP/IP", "routing", "HTTP"],
    shelf: "Floor 2 · Rack B3",
    physicalCopiesAvailable: 3,
    totalCopies: 4,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "1 KB sample",
  }),
  createBook({
    id: "python",
    title: "Python Crash Course",
    author: "Eric Matthes",
    courseCode: "CS 101",
    topics: ["Python", "programming", "functions", "projects"],
    shelf: "Floor 1 · Rack C1",
    physicalCopiesAvailable: 5,
    totalCopies: 6,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "1 KB sample",
  }),
  createBook({
    id: "discrete",
    title: "Discrete Mathematics and Its Applications",
    author: "Kenneth Rosen",
    courseCode: "MA 201",
    topics: ["discrete mathematics", "logic", "graphs", "probability"],
    shelf: "Floor 1 · Rack C2",
    physicalCopiesAvailable: 1,
    totalCopies: 4,
    ebookAvailable: true,
    ebookFormat: "PDF",
    ebookSize: "1 KB sample",
  }),
];

export interface LibraryZone {
  id: "main" | "reference" | "digital";
  name: string;
  floor: string;
  capacity: number;
  baselineOccupancy: number;
  shortName: string;
  description: string;
}

export const libraryZones: LibraryZone[] = [
  {
    id: "main",
    name: "Main Reading Hall",
    floor: "Floor 1",
    capacity: 24,
    baselineOccupancy: 0.53,
    shortName: "Reading Hall",
    description: "Open desks · east wing",
  },
  {
    id: "reference",
    name: "Reference Section",
    floor: "Floor 2",
    capacity: 18,
    baselineOccupancy: 0.19,
    shortName: "Reference",
    description: "Quiet study · west wing",
  },
  {
    id: "digital",
    name: "Digital Library",
    floor: "Ground Floor",
    capacity: 20,
    baselineOccupancy: 0.34,
    shortName: "Digital Library",
    description: "Computer stations · south wing",
  },
];

export const scenarioPresets = [
  { id: "quiet", label: "Quiet Morning", occupancyRatio: 0.29, note: "A calm start to the day" },
  { id: "peak", label: "Peak Exam Hours", occupancyRatio: 0.92, note: "High-demand study period" },
  { id: "afternoon", label: "Afternoon Study", occupancyRatio: 0.63, note: "Steady afternoon activity" },
] as const;

export type ScenarioId = (typeof scenarioPresets)[number]["id"];

export const syllabusPresets = [
  {
    label: "AI & Machine Learning Syllabus",
    text: "Artificial intelligence, search strategies, knowledge representation, supervised and unsupervised machine learning, regression, classification, neural networks, convolutional neural networks (CNN), model evaluation, linear algebra, and optimization.",
  },
  {
    label: "Computer Vision Syllabus",
    text: "Computer vision, digital image processing, image formation, feature extraction, filtering, convolutional neural networks, object detection, image segmentation, stereo vision, and transfer learning.",
  },
] as const;
