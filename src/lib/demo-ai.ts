// Offline demo logic: built-in sample answers and keyword rules. No AI service.
const answers: { keys: string[]; explanation: string; steps: string[] }[] = [
  { keys: ["overfit", "regulari"], explanation: "Overfitting is when a model learns noise in the training data and does poorly on new data.", steps: ["Compare training and validation error.", "A large gap suggests overfitting.", "Get more data or use a simpler model.", "Apply regularization or early stopping, then check again."] },
  { keys: ["regression"], explanation: "Regression predicts a number, such as a price or a score.", steps: ["Collect inputs and known outputs.", "Choose a model, such as a straight line.", "Fit it by reducing the squared error.", "Test it on unseen data."] },
  { keys: ["classification"], explanation: "Classification predicts which category an item belongs to.", steps: ["Collect labelled examples.", "Choose useful features.", "Train a classifier.", "Check accuracy, precision and recall on test data."] },
  { keys: ["cross-validation", "cross validation"], explanation: "Cross-validation tests a model on several different splits of the data.", steps: ["Split the data into k parts.", "Train on k-1 parts and test on the other.", "Repeat until each part has been the test set.", "Average the k scores."] },
  { keys: ["backprop"], explanation: "Backpropagation finds how much each weight contributed to the error.", steps: ["Run a forward pass.", "Calculate the loss.", "Apply the chain rule from output to input.", "Update the weights using the gradients."] },
  { keys: ["gradient descent"], explanation: "Gradient descent lowers the loss by moving weights against the gradient.", steps: ["Start with initial weights.", "Calculate the gradient of the loss.", "Step the opposite way, scaled by the learning rate.", "Repeat until the loss stops improving."] },
  { keys: ["activation"], explanation: "An activation function lets a neural network learn non-linear patterns.", steps: ["A neuron adds its weighted inputs.", "The function transforms that sum.", "ReLU, sigmoid and tanh are common choices.", "The output goes to the next layer."] },
  { keys: ["naive bayes"], explanation: "Naive Bayes picks the most probable class, assuming features are independent within a class.", steps: ["Find how common each class is.", "Find the probability of each feature per class.", "Multiply them together.", "Pick the class with the highest result."] },
  { keys: ["cluster"], explanation: "Clustering groups similar items without using labels.", steps: ["Choose a similarity measure.", "In k-means, pick k starting centres.", "Assign each point to the nearest centre.", "Recalculate centres and repeat until stable."] },
];

const topicsOf = (syllabus: string) => syllabus.split(/[,.;\n]|\band\b/).map((t) => t.trim()).filter((t) => t.length > 3);

type Input = { data: { subject: string; unit: string; syllabus: string; question?: string; practiceOnly?: boolean } };

export async function askAiTeacher({ data }: Input) {
  const q = (data.question ?? "").toLowerCase();
  const hit = answers.find((a) => a.keys.some((k) => q.includes(k) && data.syllabus.toLowerCase().includes(k)));
  if (!hit) return { ok: false as const, error: `No sample answer matches this question in this unit. Try a topic such as: ${topicsOf(data.syllabus).slice(0, 4).join(", ")}. Not every topic has a sample answer.` };
  const k = hit.keys[0] === "overfit" ? "overfitting" : hit.keys[0] === "backprop" ? "backpropagation" : hit.keys[0] === "cluster" ? "clustering" : hit.keys[0];
  return { ok: true as const, result: { explanation: hit.explanation, steps: hit.steps, practiceQuestions: [`Define ${k} in your own words.`, `Explain the main steps involved in ${k}.`, `Give one real example where ${k} matters.`] } };
}

export async function predictExamQuestions({ data }: Input) {
  const topics = topicsOf(data.syllabus);
  if (!topics.length) return { ok: false as const, error: "No topics found. Separate topics with commas." };
  const make = (start: number, count: number, text: (t: string) => string) =>
    Array.from({ length: Math.min(count, topics.length) }, (_, i) => {
      const topic = topics[(start + i) % topics.length]!;
      return { question: text(topic), highProbability: topics.indexOf(topic) < 2, reason: `Covers the syllabus topic "${topic}".` };
    });
  return { ok: true as const, result: {
    twoMark: make(0, 4, (t) => `Define: ${t}.`),
    eightMark: make(0, 3, (t) => `Explain ${t} with a suitable example.`),
    sixteenMark: make(0, 2, (t) => `Discuss ${t} in detail, including its working, uses and limitations.`),
  } };
}
