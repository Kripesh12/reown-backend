import {
  getSimilarProducts,
  searchProducts,
} from "../controllers/models.controller";
import { Router } from "express";

export const modelsRouter = Router();

modelsRouter.get("/recommendation/:productId", getSimilarProducts);
modelsRouter.get("/search", searchProducts);
