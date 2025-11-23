import { Request, Response, NextFunction } from "express";
import { CosineRecommendationService } from "../services/CosineRecommendationService";
import { TfIdfSearchService } from "../services/TfIdfSearch.service";

const service = new CosineRecommendationService();
const searchService = new TfIdfSearchService();

export const getSimilarProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;
    const limit = Number(req.query.limit) || 4;

    const products = await service.findSimilarProducts(productId, limit);

    res.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (err) {
    next(err);
  }
};

export const searchProducts = async (req: Request, res: Response) => {
  try {
    const q = req.query.q as string;

    if (!q || q.trim().length === 0)
      return res.status(400).json({ message: "Query is required" });

    const results = await searchService.search(q);

    return res.json({
      query: q,
      total: results.length,
      products: results,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Search failed" });
  }
};
