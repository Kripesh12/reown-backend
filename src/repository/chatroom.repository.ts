import { AppDataSource } from "../config/data-source";
import { ChatRoom } from "../models/ChatRoom";

export const ChatRoomRepository = AppDataSource.getRepository(ChatRoom).extend({
  async getChatsForUser(userId: string) {
    return this.createQueryBuilder("room")
      .leftJoinAndSelect("room.seller", "seller")
      .leftJoinAndSelect("room.user", "user")
      .leftJoinAndSelect("room.messages", "messages")
      .where("room.userId = :userId", { userId })
      .orderBy("messages.createdAt", "DESC")
      .getMany();
  },

  async getChatsForSeller(sellerId: string) {
    return this.createQueryBuilder("room")
      .leftJoinAndSelect("room.seller", "seller")
      .leftJoinAndSelect("room.user", "user")
      .leftJoinAndSelect("room.messages", "messages")
      .where("room.sellerId = :sellerId", { sellerId })
      .orderBy("messages.createdAt", "DESC")
      .getMany();
  },

  async getRoom(roomId: string) {
    return this.findOne({
      where: { id: roomId },
      relations: ["user", "seller", "messages"],
    });
  },
});
