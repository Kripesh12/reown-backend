import { Message } from "../models/Message";
import { Server, Socket } from "socket.io";

export const chatSocketHandler = (io: Server, socket: Socket) => {
  console.log(`Socket is connected: ${socket.id}`);

  socket.on("join_room", (roomId: string) => {
    socket.join(roomId);
    console.log(`User joined room: ${roomId}`);
  });

  socket.on("send_message", async (data) => {
    const { roomId, senderType, senderId, content } = data;
    try {
      const message = await Message.create({
        chatRoom: { id: roomId },
        content,
        ...(senderType === "user"
          ? { senderUser: { id: senderId } }
          : { senderSeller: { id: senderId } }),
      }).save();

      const fullMessage = await Message.findOne({
        where: { id: message.id },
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

      io.to(roomId).emit("receive_message", fullMessage);
    } catch (error) {
      console.log("Message save failed: ", error);
    }
  });

  socket.on("disconnect", () => {
    console.log(`Socket is disconnected : ${socket.id}`);
  });
};
