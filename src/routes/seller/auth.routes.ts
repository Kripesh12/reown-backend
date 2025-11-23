import { Router } from "express";
import {
  sellerRefresh,
  sellerLogin,
  sellerSignUp,
  getSellerDetails,
} from "../../controllers/seller/auth.controller";
import { SellerLoginDTO, sellerSignUpDTO } from "../../dtos/seller/auth.dto";
import { validateDto } from "../../middlewares/validateDto.middleware";
import { authenticateSeller } from "../../middlewares/auth.middleware";

const sellerAuthRoute = Router();

sellerAuthRoute.post("/sign-up", validateDto(sellerSignUpDTO), sellerSignUp);
sellerAuthRoute.post("/sign-in", validateDto(SellerLoginDTO), sellerLogin);
sellerAuthRoute.post("/refresh-token", sellerRefresh);
sellerAuthRoute.get("/details", authenticateSeller, getSellerDetails);

export default sellerAuthRoute;
