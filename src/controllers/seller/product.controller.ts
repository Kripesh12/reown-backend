import { NextFunction, Request, Response } from "express";
import { Category } from "../../models/Categories";
import { Seller } from "../../models/Seller";
import { In } from "typeorm";
import { Product } from "../../models/Products";
import { ProductImage } from "../../models/ProductImage";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../../utils/HttpException";
import { checkToxicity } from "../../utils/toxicityChecker";

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      title,
      description,
      price,
      location,
      condition,
      latitude,
      longitude,
      category,
      status,
    } = req.body;

    // if (await checkToxicity(title))
    //   throw new BadRequestException("Title contain inappropriate content");

    // if (await checkToxicity(description))
    //   throw new BadRequestException(
    //     "Description contain inappropriate content"
    //   );

    const imageUrls = req?.cloudinaryImageUrl;

    if (!Array.isArray(imageUrls) || imageUrls.length === 0)
      throw new BadRequestException("At least one product image is required");

    const sellerId = req?.user?.id;
    if (!sellerId) throw new UnauthorizedException();

    const seller = await Seller.findOne({ where: { id: sellerId } });
    if (!seller) throw new BadRequestException("Seller not found");

    const categories = await Category.find({ where: { id: In(category) } });

    if (categories.length !== category.length) {
      return res
        .status(400)
        .json({ error: "One or more categories not found" });
    }

    const product = await Product.create({
      title,
      description,
      price,
      condition,
      latitude,
      longitude,
      location,
      status,
      seller: seller,
      category: categories,
    }).save();

    const images = await Promise.all(
      imageUrls!.map((url: string, index: number) =>
        ProductImage.create({
          imageUrl: url,
          sortOrder: index,
          isPrimary: index === 0,
          product,
        }).save()
      )
    );

    return res.status(201).json({
      success: true,
      message: "Product listed successfully",
      product,
      images,
    });
  } catch (error) {
    next(error);
  }
};

export const listProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const products = await Product.find({
      relations: ["category", "images"],
      order: { createdAt: "DESC" },
    });

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const sellerId = req.user?.id;
    console.log("Seller Id: ", sellerId);
    if (!sellerId) throw new UnauthorizedException("Unauthorized");

    const products = await Product.find({
      where: { seller: { id: sellerId } },
      relations: ["images", "category"],
      order: { createdAt: "DESC" },
    });

    return res.status(200).json({
      success: true,
      message: "My products fetched successfully",
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({
      where: { id },
      relations: ["category", "images", "seller"],
    });

    if (!product) throw new NotFoundException("Product not found");

    const filteredProduct = {
      ...product,
      seller: {
        id: product.seller.id,
        fullName: product.seller.fullName,
      },
    };

    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: filteredProduct,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const sellerId = req.user?.id;

    if (!sellerId)
      throw new UnauthorizedException("Unauthorized to delete product");

    const product = await Product.findOne({
      where: { id },
      relations: ["seller"],
    });

    if (!product) throw new NotFoundException("Product not found");

    if (product.seller.id !== sellerId)
      throw new UnauthorizedException(
        "Only the product that you listed can be deleted"
      );

    await product.remove();
    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      price,
      location,
      condition,
      latitude,
      longitude,
      category,
      status,
    } = req.body;

    const sellerId = req?.user?.id;
    if (!sellerId) throw new UnauthorizedException();

    const existingProduct = await Product.findOne({
      where: { id },
      relations: ["seller", "category", "images"],
    });

    if (!existingProduct) throw new NotFoundException("Product not found");

    if (existingProduct.seller.id !== sellerId) {
      throw new UnauthorizedException("You can only edit your own products");
    }

    const categories = await Category.find({ where: { id: In(category) } });
    if (categories.length !== category.length) {
      throw new BadRequestException("One or more categories not found");
    }

    const newImageUrls = req?.cloudinaryImageUrl || [];
    let imagesToKeep: ProductImage[] = [];

    if (newImageUrls.length > 0) {
      await ProductImage.delete({ product: { id } });

      const newImages = await Promise.all(
        newImageUrls.map((url: string, index: number) =>
          ProductImage.create({
            imageUrl: url,
            sortOrder: index,
            isPrimary: index === 0,
            product: existingProduct,
          }).save()
        )
      );
      imagesToKeep = newImages;
    } else {
      imagesToKeep = existingProduct.images;
    }

    existingProduct.title = title;
    existingProduct.description = description;
    existingProduct.price = price;
    existingProduct.location = location;
    existingProduct.condition = condition;
    existingProduct.latitude = latitude;
    existingProduct.longitude = longitude;
    existingProduct.status = status;
    existingProduct.category = categories;
    existingProduct.updatedAt = new Date();

    const updatedProduct = await existingProduct.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
      images: imagesToKeep,
    });
  } catch (error) {
    next(error);
  }
};
