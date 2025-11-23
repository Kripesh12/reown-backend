import { Product, ProductCondition, ProductStatus } from "../models/Products";

export class CosineRecommendationService {
  //weights
  private weights = {
    category: 0.35,
    price: 0.25,
    condition: 0.15,
    location: 0.2,
    popularity: 0.05,
  };

  // MAIN FUNCTION
  async findSimilarProducts(
    productId: string,
    k: number = 5
  ): Promise<Product[]> {
    const target = await Product.findOne({
      where: { id: productId },
      relations: ["category", "seller", "comments"],
    });

    if (!target) return [];

    const products = await Product.find({
      where: { status: ProductStatus.ACTIVE },
      relations: ["category", "seller", "comments", "images"],
    });

    const targetVector = this.toVector(target, products);

    const scored = products
      .filter((p) => p.id !== productId)
      .map((p) => ({
        product: p,
        similarity: this.cosineSimilarity(
          targetVector,
          this.toVector(p, products)
        ),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k)
      .map((item) => item.product);

    return scored;
  }

  private toVector(p: Product, all: Product[]): number[] {
    const maxPrice = Math.max(...all.map((x) => Number(x.price) || 1));
    const maxViews = Math.max(...all.map((x) => x.viewCount || 0), 1);
    const maxComments = Math.max(...all.map((x) => x.comments.length || 0), 1);

    const priceNorm = Number(p.price) / maxPrice;
    const conditionNorm = this.conditionToNumber(p.condition) / 5;

    const latScaled = Number(p.latitude) / 90;
    const lonScaled = Number(p.longitude) / 180;

    const popularity =
      ((p.viewCount || 0) / maxViews + (p.comments.length || 0) / maxComments) /
      2;

    return [
      ...this.categoryVector(p, all).map((v) => v * this.weights.category),
      priceNorm * this.weights.price,
      conditionNorm * this.weights.condition,
      latScaled * this.weights.location,
      lonScaled * this.weights.location,
      popularity * this.weights.popularity,
    ];
  }

  private categoryVector(p: Product, all: Product[]): number[] {
    const allCategories = Array.from(
      new Set(all.flatMap((prod) => prod.category.map((c) => c.name)))
    );

    return allCategories.map((cat) =>
      p.category.some((c) => c.name === cat) ? 1 : 0
    );
  }

  private conditionToNumber(cond: ProductCondition): number {
    const map: Record<ProductCondition, number> = {
      new: 5,
      like_new: 4,
      excellent: 3,
      good: 2,
      fair: 1,
      poor: 0,
    };
    return map[cond] ?? 0;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      magA += a[i] * a[i];
      magB += b[i] * b[i];
    }

    if (magA === 0 || magB === 0) return 0;

    return dot / (Math.sqrt(magA) * Math.sqrt(magB));
  }
}
