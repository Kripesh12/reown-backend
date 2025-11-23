import { Product, ProductStatus } from "../models/Products";
import { Category } from "../models/Categories";

// -------------------------------
// Helper: Tokenizer
// -------------------------------
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

// -------------------------------
// Helper: Cosine Similarity
// -------------------------------
function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0,
    magA = 0,
    magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

// -------------------------------
// TF-IDF Search Service
// -------------------------------
export class TfIdfSearchService {
  private vocabulary: string[] = [];
  private idf: Record<string, number> = {};

  // Build vocabulary and idf
  private buildVocabulary(products: Product[]): void {
    const termDocumentCount: Record<string, number> = {};
    const vocabSet = new Set<string>();

    for (const p of products) {
      const text = this.extractText(p);
      const tokens = new Set(tokenize(text));

      tokens.forEach((t) => {
        vocabSet.add(t);
        termDocumentCount[t] = (termDocumentCount[t] || 0) + 1;
      });
    }

    this.vocabulary = Array.from(vocabSet);

    const totalDocs = products.length;
    this.vocabulary.forEach((term) => {
      this.idf[term] = Math.log(totalDocs / (1 + termDocumentCount[term]));
    });
  }

  // Extract searchable text from Product
  private extractText(p: Product): string {
    const categories = p.category?.map((c) => c.name).join(" ") ?? "";

    return `${p.title} ${p.description} ${categories}`;
  }

  // Convert product → TF-IDF vector
  private toTfIdfVector(text: string): number[] {
    const tokens = tokenize(text);
    const tf: Record<string, number> = {};

    tokens.forEach((t) => (tf[t] = (tf[t] || 0) + 1));

    return this.vocabulary.map((term) => {
      const termFreq = tf[term] || 0;
      return termFreq * this.idf[term]; // TF * IDF
    });
  }

  // ----------------------------------------
  // MAIN SEARCH FUNCTION
  // ----------------------------------------
  async search(query: string, limit: number = 20) {
    const products = await Product.find({
      where: { status: ProductStatus.ACTIVE },
      relations: ["category", "seller", "images"],
    });

    if (!products.length) return [];

    // 1. Build vocabulary + IDF
    this.buildVocabulary(products);

    // 2. Build TF-IDF vectors for all products
    const productVectors = products.map((p) => ({
      product: p,
      vector: this.toTfIdfVector(this.extractText(p)),
    }));

    // 3. Convert query → vector
    const queryVector = this.toTfIdfVector(query);

    // 4. Compute cosine similarity
    const results = productVectors
      .map((item) => ({
        product: item.product,
        similarity: cosineSimilarity(queryVector, item.vector),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .filter((item) => item.similarity > 0) // remove irrelevant
      .slice(0, limit);

    return results;
  }
}
