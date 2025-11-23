import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { Seller } from "../../models/Seller";
import bcrypt from "bcrypt";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../../utils/HttpException";
import { sign, verify } from "../../utils/jwt";

export const sellerSignUp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { fullName, email, password, phoneNumber } = req.body;

    const existingSeller = await Seller.findOne({ where: { email } });

    if (existingSeller)
      throw new BadRequestException("Seller with this email already exist.");

    const hashedPassword = await bcrypt.hash(password, 12);

    const seller = await Seller.create({
      fullName,
      email,
      password: hashedPassword,
      phoneNumber,
    }).save();

    const { password: _, ...sellerResponse } = seller;

    res.status(201).json({
      success: true,
      message: "Seller created successfully",
      seller: sellerResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const sellerLogin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    const existingSeller = await Seller.findOne({ where: { email } });
    if (!existingSeller)
      throw new UnauthorizedException("Invalid Credentials.");

    const isPasswordValid = await bcrypt.compare(
      password,
      existingSeller.password
    );
    if (!isPasswordValid)
      throw new UnauthorizedException("Invalid Credentials.");

    const payload = { id: existingSeller.id, role: "seller" };

    const accessToken = sign(payload, { expiresIn: "1h" });
    const refreshToken = sign(payload, { expiresIn: "7d" });

    res.status(200).json({
      success: true,
      message: "Login successful",
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const sellerRefresh = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      throw new UnauthorizedException("Refresh token is missing");
    }

    const refreshToken = authHeader.split(" ")[1];

    let decoded: JwtPayload;

    try {
      decoded = verify(refreshToken);
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const seller = await Seller.findOne({ where: { id: decoded.id } });
    if (!seller) throw new UnauthorizedException("Invalid refresh token");

    const payload = { id: seller.id, role: "seller" };
    const accessToken = sign(payload, { expiresIn: "1h" });

    res.status(200).json({
      success: true,
      access_token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const getSellerDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.user?.id;

    const seller = await Seller.findOne({
      where: { id: sellerId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        isVerified: true,
        rating: true,
      },
    });

    if (!seller) throw new NotFoundException("Seller not found");

    const { password, ...sellerInfo } = seller;

    res.status(200).json({
      success: true,
      seller: sellerInfo,
    });
  } catch (error) {
    next(error);
  }
};
