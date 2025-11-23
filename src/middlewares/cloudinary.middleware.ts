import { Request, Response, NextFunction } from "express";
import { cloudinary } from "../utils/cloudinary";

const uploadToCloudinary = (fileBuffer: Buffer): Promise<any> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

export const cloudinaryUploadMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({ message: "No files provided" });
    }

    const cloudinaryImageUrls: string[] = [];

    for (const file of files) {
      const uploaded = await uploadToCloudinary(file.buffer);
      cloudinaryImageUrls.push(uploaded.secure_url);
    }

    req.cloudinaryImageUrl = cloudinaryImageUrls;
    next();
  } catch (error) {
    next(error);
  }
};
