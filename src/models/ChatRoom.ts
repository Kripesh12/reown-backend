import { Entity, ManyToOne, OneToMany, Column } from "typeorm";
import { CommonEntity } from ".";
import { User } from "./User";
import { Seller } from "./Seller";
import { Message } from "./Message";

@Entity({ name: "chat_rooms" })
export class ChatRoom extends CommonEntity {
  @ManyToOne(() => User, { onDelete: "CASCADE" })
  user!: User;

  @ManyToOne(() => Seller, { onDelete: "CASCADE" })
  seller!: Seller;

  @OneToMany(() => Message, (message) => message.chatRoom)
  messages!: Message[];

  @Column({ default: false })
  isArchived!: boolean;
}
