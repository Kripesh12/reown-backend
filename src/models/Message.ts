// Message.ts
import { Entity, Column, ManyToOne } from "typeorm";
import { CommonEntity } from ".";
import { ChatRoom } from "./ChatRoom";
import { User } from "./User";
import { Seller } from "./Seller";

@Entity({ name: "messages" })
export class Message extends CommonEntity {
  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.messages, {
    onDelete: "CASCADE",
  })
  chatRoom!: ChatRoom;

  @ManyToOne(() => User, { nullable: true })
  senderUser?: User;

  @ManyToOne(() => Seller, { nullable: true })
  senderSeller?: Seller;

  @Column({ type: "text" })
  content!: string;

  @Column({ default: false })
  isRead!: boolean;
}
