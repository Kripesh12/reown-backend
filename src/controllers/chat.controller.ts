import { AppDataSource } from "../config/data-source";
import { Request, Response, NextFunction } from "express";
import { ChatRoom } from "../models/ChatRoom";
import { Message } from "../models/Message";
import { ChatRoomRepository } from "../repository/chatroom.repository";

export const startChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId, sellerId } = req.body;

    const chatRepo = AppDataSource.getRepository(ChatRoom);

    let chat = await chatRepo.findOne({
      where: { user: { id: userId }, seller: { id: sellerId } },
      relations: ["user", "seller"],
    });

    if (!chat) {
      chat = await chatRepo
        .create({
          user: { id: userId },
          seller: { id: sellerId },
        })
        .save();
    }

    res.json(chat);
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { roomId } = req.params;
    const messageRepo = AppDataSource.getRepository(Message);

    const messages = await messageRepo.find({
      where: { chatRoom: { id: roomId } },
      order: { createdAt: "ASC" },
      relations: ["senderUser", "senderSeller"],
      select: {
        id: true,
        content: true,
        createdAt: true,
        isRead: true,
        senderUser: {
          id: true,
          fullName: true,
          profileImage: true,
        },
        senderSeller: {
          id: true,
          fullName: true,
          profileImage: true,
        },
      },
    });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

export const listSellerChats = async (req: Request, res: Response) => {
  try {
    const sellerId = req.user?.id;

    const chats = await ChatRoomRepository.getChatsForSeller(sellerId!);

    const formatted = chats.map((room) => ({
      id: room.id,
      user: room.user,
      seller: room.seller,
      latestMessage: room.messages[0] || null,
      updatedAt: room.updatedAt,
    }));

    return res.json({ success: true, data: formatted });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};
