import { NextFunction, Request, Response } from "express";
import { Jwt, JwtPayload } from "jsonwebtoken";
import { User } from "../../models/User";
import bcrypt from "bcrypt";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../utils/HttpException";
import { sign, verify, sendVerificationEmail } from "../../utils";

export const userSignUp = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { token, fullName, password } = req.body;
    if (!token)
      throw new BadRequestException("Verification token is required.");

    const result = await verify(token);

    if (!result.valid || !result.decoded) {
      throw new BadRequestException("Invalid or expired token");
    }

    const decoded = result.decoded as JwtPayload;
    const email = decoded.email;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser)
      throw new BadRequestException("User with this email already exists.");

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
    }).save();

    const { password: _, ...userResponse } = user;

    res.status(201).json({
      success: true,
      message: "Signup successful",
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const userLogin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (!existingUser) throw new UnauthorizedException("Invalid credentials.");

    const isPasswordValid = await bcrypt.compare(
      password,
      existingUser.password
    );
    if (!isPasswordValid)
      throw new UnauthorizedException("Invalid credentials.");

    await existingUser.save();

    const payload = { id: existingUser.id, role: "user" };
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

export const userRefresh = async (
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

    const user = await User.findOne({ where: { id: decoded.id } });
    if (!user) throw new UnauthorizedException("Invalid refresh token");

    const payload = { id: user.id, role: "user" };
    const accessToken = sign(payload, { expiresIn: "1h" });

    res.status(200).json({
      success: true,
      access_token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;

    const user = await User.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("User not found");

    const { password: _, ...userProfile } = user;

    res.status(200).json({
      success: true,
      user: userProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserPreferences = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id;
    const { favoriteCategories, priceRange } = req.body;

    const user = await User.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("User not found");

    user.preferences = {
      favoriteCategories:
        favoriteCategories || user.preferences?.favoriteCategories,
      priceRange: priceRange || user.preferences?.priceRange,
    };

    await user.save();

    const { password: _, ...userResponse } = user;

    res.status(200).json({
      success: true,
      message: "Preferences updated successfully",
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

export const requestEmailVerification = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email } = req.body;
    if (!email) throw new BadRequestException("Email is required.");

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser)
      throw new BadRequestException("User with this email already exists.");

    const token = sign({ email }, { expiresIn: "15m" });

    await sendVerificationEmail(email, token);

    res.status(200).json({
      success: true,
      message: "Verification email sent successfully.",
    });
  } catch (error) {
    next(error);
  }
};
