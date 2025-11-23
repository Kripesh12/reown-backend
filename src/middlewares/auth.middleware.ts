import dotenv from "dotenv";
dotenv.config();

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UnauthorizedException } from "../utils/HttpException";

export const authenticateSeller = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Authorization token are missing or malformed" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.SECRET!;
    const decoded = jwt.verify(token, secret) as any;

    if (decoded.role !== "seller") {
      throw new UnauthorizedException("Access denied. Seller role required.");
    }

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

export const authenticateBuyer = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Authorization token are missing or malformed" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.SECRET!;
    const decoded = jwt.verify(token, secret) as any;

    if (decoded.role !== "user") {
      throw new UnauthorizedException("Access denied. Buyer role required.");
    }

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
