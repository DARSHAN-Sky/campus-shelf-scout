export interface AcademicSubject {
  id: string;
  name: string;
  code: string;
  units: { id: string; name: string; syllabus: string }[];
}

export const academicSubjects: AcademicSubject[] = [
  {
    id: "machine-learning",
    name: "Machine Learning",
    code: "AIML 302",
    units: [
      { id: "ml-1", name: "Unit I · Learning Foundations", syllabus: "Supervised and unsupervised learning, regression, classification, bias-variance trade-off, model evaluation, cross-validation, overfitting and regularization." },
      { id: "ml-2", name: "Unit II · Neural Networks", syllabus: "Perceptrons, multilayer neural networks, activation functions, backpropagation, gradient descent, loss functions and optimization." },
      { id: "ml-3", name: "Unit III · Probabilistic Models", syllabus: "Bayesian learning, naive Bayes, expectation maximization, clustering, Gaussian mixture models and dimensionality reduction." },
    ],
  },
  {
    id: "deep-learning",
    name: "Deep Learning",
    code: "AIML 304",
    units: [
      { id: "dl-1", name: "Unit I · Deep Networks", syllabus: "Deep feedforward networks, backpropagation, optimizers, dropout, batch normalization, initialization and regularization." },
      { id: "dl-2", name: "Unit II · Convolutional Networks", syllabus: "Convolution, pooling, CNN architectures, image classification, transfer learning and object detection." },
      { id: "dl-3", name: "Unit III · Sequence Models", syllabus: "Recurrent neural networks, LSTM, GRU, sequence prediction, attention and transformers." },
    ],
  },
  {
    id: "natural-language-processing",
    name: "Natural Language Processing",
    code: "NLP 401",
    units: [
      { id: "nlp-1", name: "Unit I · Text Processing", syllabus: "Tokenization, stemming, lemmatization, part-of-speech tagging, n-grams, language models and text classification." },
      { id: "nlp-2", name: "Unit II · Meaning & Embeddings", syllabus: "Vector semantics, word embeddings, Word2Vec, GloVe, semantic similarity and information retrieval." },
      { id: "nlp-3", name: "Unit III · Modern NLP", syllabus: "Sequence labeling, attention, transformers, BERT, machine translation, question answering and large language models." },
    ],
  },
  {
    id: "computer-vision",
    name: "Computer Vision",
    code: "CV 301",
    units: [
      { id: "cv-1", name: "Unit I · Image Processing", syllabus: "Image formation, filtering, edge detection, feature extraction, corners, texture and image segmentation." },
      { id: "cv-2", name: "Unit II · Recognition", syllabus: "Object recognition, CNN classification, feature descriptors, object detection and transfer learning." },
      { id: "cv-3", name: "Unit III · Geometry & Motion", syllabus: "Camera geometry, stereo vision, depth estimation, optical flow, motion tracking and 3D reconstruction." },
    ],
  },
  {
    id: "mathematics-for-ml",
    name: "Mathematics for ML",
    code: "MAT 401",
    units: [
      { id: "mat-1", name: "Unit I · Linear Algebra", syllabus: "Vectors, matrices, systems of linear equations, vector spaces, eigenvalues, eigenvectors and matrix decompositions." },
      { id: "mat-2", name: "Unit II · Calculus & Optimization", syllabus: "Partial derivatives, gradients, Jacobian, Hessian, gradient descent, convex optimization and constrained optimization." },
      { id: "mat-3", name: "Unit III · Probability", syllabus: "Probability distributions, random variables, Bayes theorem, expectation, variance, covariance and statistical inference." },
    ],
  },
];

export interface BookRequest {
  id: string;
  title: string;
  author: string;
  subject: string;
  requestType: "New Book Purchase" | "Extra Physical Copies" | "Library Feedback";
  reason: string;
  votes: number;
  status: "Pending Review" | "High Demand" | "Ordered";
}

export const initialBookRequests: BookRequest[] = [
  {
    id: "request-pattern-recognition",
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    subject: "Machine Learning · Semester 6",
    requestType: "Extra Physical Copies",
    reason: "Only one copy is usually available during Unit III revision week.",
    votes: 32,
    status: "High Demand",
  },
  {
    id: "request-designing-ml-systems",
    title: "Designing Machine Learning Systems",
    author: "Chip Huyen",
    subject: "Machine Learning · Semester 7",
    requestType: "New Book Purchase",
    reason: "Useful for deployment, monitoring and production ML project work.",
    votes: 24,
    status: "Pending Review",
  },
  {
    id: "request-dive-deep-learning",
    title: "Dive into Deep Learning",
    author: "Aston Zhang et al.",
    subject: "Deep Learning · Semester 6",
    requestType: "New Book Purchase",
    reason: "Requested for worked examples and interactive CNN notebooks.",
    votes: 18,
    status: "Ordered",
  },
];
