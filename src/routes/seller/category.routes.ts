import { validateDto } from "../../middlewares/validateDto.middleware";
import { CategoryController } from "../../controllers/seller/category.controller";
import { Router } from "express";
import { CategoryCreateDto } from "../../dtos/seller/category.dto";

const categoryRoutes = Router();

categoryRoutes.get("/", CategoryController.getAllCategories);
categoryRoutes.get("/:id", CategoryController.getCategoryProducts);
categoryRoutes.post(
  "/",
  validateDto(CategoryCreateDto),
  CategoryController.createCategory
);

export default categoryRoutes;
