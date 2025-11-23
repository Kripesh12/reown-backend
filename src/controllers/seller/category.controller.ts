import { NextFunction, Request, Response } from "express";
import { Category } from "../../models/Categories";
import { BadRequestException } from "../../utils/HttpException";

export class CategoryController {
  static async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, isActive } = req.body;

      if (!name) {
        return res.status(400).json({ message: "Category name is required" });
      }

      const existingCategory = await Category.findOne({ where: { name } });
      if (existingCategory)
        throw new BadRequestException("Category with this name already exist");

      const category = await Category.create({
        name,
        isActive,
      }).save();

      return res.status(201).json({
        message: "Category created successfully",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllCategories(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const categories = await Category.find({
        relations: ["product"],
      });

      return res.status(200).json({
        categories,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCategoryProducts(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({ message: "Category ID is required" });
      }

      const category = await Category.findOne({
        where: { id },
        relations: ["product", "product.images"],
      });

      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      return res.status(200).json({
        success: true,
        message: "Category products fetched successfully",
        data: {
          category: category.name,
          products: category.product,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
