import { Router } from "express";

import {
  createProduct,
  deleteProduct,
  getMyProducts,
  getProductById,
  listProducts,
} from "../../controllers/seller/product.controller";

import { ProductCreateDto } from "../../dtos/seller/productCreate.dto";

import { validateDto } from "../../middlewares/validateDto.middleware";
import { authenticateSeller } from "../../middlewares/auth.middleware";
import { uploadImage } from "../../middlewares/imageUpload.middleware";
import { cloudinaryUploadMiddleware } from "../../middlewares/cloudinary.middleware";

const productRoutes = Router();

productRoutes.get("/", listProducts);
productRoutes.get("/my-products", authenticateSeller, getMyProducts);
productRoutes.get("/:id", getProductById);
productRoutes.post(
  "/",
  authenticateSeller,
  uploadImage,
  cloudinaryUploadMiddleware,
  validateDto(ProductCreateDto),
  createProduct
);
productRoutes.delete("/:id", authenticateSeller, deleteProduct);

export default productRoutes;
