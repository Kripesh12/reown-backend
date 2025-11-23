import {
  getMessages,
  listSellerChats,
  startChat,
} from "../controllers/chat.controller";
import { Router } from "express";
import {
  authenticateBuyer,
  authenticateSeller,
} from "../middlewares/auth.middleware";

const chatRoutes = Router();

chatRoutes.post("/start", authenticateBuyer, startChat);
chatRoutes.get("/:roomId/messages", getMessages);
chatRoutes.get("/seller-chat", authenticateSeller, listSellerChats);
export default chatRoutes;
