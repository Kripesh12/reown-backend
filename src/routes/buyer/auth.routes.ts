import { Router } from "express";
import {
  userRefresh,
  userLogin,
  userSignUp,
  requestEmailVerification,
  getUserProfile,
} from "../../controllers/buyer/auth.controller";
import { validateDto } from "../../middlewares/validateDto.middleware";
import {
  UserSignUpDTO,
  UserLoginDTO,
  RequestVerificationDTO,
} from "../../dtos/buyer/auth.dto";
import { authenticateBuyer } from "../../middlewares/auth.middleware";

const userAuthRoute = Router();

userAuthRoute.post("/sign-up", validateDto(UserSignUpDTO), userSignUp);
userAuthRoute.post("/sign-in", validateDto(UserLoginDTO), userLogin);
userAuthRoute.post(
  "/request-verification",
  validateDto(RequestVerificationDTO),
  requestEmailVerification
);
userAuthRoute.post("/refresh-token", userRefresh);

userAuthRoute.get("/user-details", authenticateBuyer, getUserProfile);

export default userAuthRoute;
