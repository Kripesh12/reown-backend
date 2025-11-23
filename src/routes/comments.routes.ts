import {
  askQuestion,
  getProductComments,
  getCommentById,
  getSellerComments,
  replyToQuestion,
} from "../controllers/comment.controller";
import { Router } from "express";
import {
  authenticateBuyer,
  authenticateSeller,
} from "../middlewares/auth.middleware";

export const commentRouter = Router();

commentRouter.get("/product/:productId/comments", getProductComments);

commentRouter.post(
  "/product/:productId/comments",
  authenticateBuyer,
  askQuestion
);

commentRouter.get("/seller", authenticateSeller, getSellerComments);

commentRouter.post(
  "/seller/:commentId/reply",
  authenticateSeller,
  replyToQuestion
);

// MUST ALWAYS BE LAST
commentRouter.get("/:commentId", getCommentById);
