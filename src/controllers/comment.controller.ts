import { NextFunction, Request, Response } from "express";
import { ProductComment } from "../models/ProductComment";
import { Product } from "../models/Products";
import {
  BadRequestException,
  checkToxicity,
  NotFoundException,
  UnauthorizedException,
} from "../utils";
import { IsNull } from "typeorm";

export const getProductComments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;

    const product = await Product.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");

    const comments = await ProductComment.find({
      where: {
        product: { id: productId },
        parentComment: IsNull(), // ✅ ONLY questions (exclude replies)
      },
      relations: [
        "buyer",
        "seller",
        "replies",
        "replies.seller",
        "replies.buyer",
      ],
      order: {
        createdAt: "DESC",
        replies: { createdAt: "ASC" },
      },
    });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (err) {
    next(err);
  }
};

export const getSellerComments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const seller = req.user;

    const comments = await ProductComment.find({
      where: {
        authorType: "buyer",
        product: { seller: { id: seller?.id } },
      },
      relations: ["product", "buyer", "replies"],
      order: { createdAt: "DESC" },
    });

    return res.status(200).json({
      success: true,
      comments,
    });
  } catch (err) {
    next(err);
  }
};

export const getCommentById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { commentId } = req.params;

    const comment = await ProductComment.findOne({
      where: { id: commentId },
      relations: [
        "product",
        "product.seller",
        "buyer",
        "replies",
        "replies.seller",
      ],
    });

    if (!comment) throw new NotFoundException("Comment not found");

    return res.status(200).json({
      success: true,
      comment,
    });
  } catch (err) {
    next(err);
  }
};

export const askQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId } = req.params;
    const { message } = req.body;
    const buyer = req.user;

    if (await checkToxicity(message))
      throw new BadRequestException("Message contain inappropriate content");

    const product = await Product.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");

    const comment = ProductComment.create({
      message,
      authorType: "buyer",
      buyer,
      product,
      parentComment: null,
    });

    await comment.save();

    return res.status(201).json({
      success: true,
      comment,
    });
  } catch (err) {
    next(err);
  }
};

export const replyToQuestion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { commentId } = req.params;
    const { message } = req.body;
    const seller = req.user;

    const parent = await ProductComment.findOne({
      where: { id: commentId },
      relations: ["product", "product.seller"],
    });

    if (!parent) throw new NotFoundException("Comment not found");

    if (parent.product.seller.id !== seller?.id)
      throw new UnauthorizedException("You cannot reply");

    const reply = ProductComment.create({
      message,
      authorType: "seller",
      seller,
      product: parent.product,
      parentComment: parent,
    });

    await reply.save();

    return res.status(201).json({
      success: true,
      reply,
    });
  } catch (err) {
    next(err);
  }
};
