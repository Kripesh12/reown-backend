import dotenv from "dotenv";
dotenv.config();

import { DataSource } from "typeorm";
import { User } from "../models/User";
import { Product } from "../models/Products";
import { Category } from "../models/Categories";
import { Seller } from "../models/Seller";
import { ProductImage } from "../models/ProductImage";
import { ChatRoom } from "../models/ChatRoom";
import { Message } from "../models/Message";
import { ProductComment } from "../models/ProductComment";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  entities: [
    User,
    Product,
    Category,
    Seller,
    ProductImage,
    ChatRoom,
    Message,
    ProductComment,
  ],
  synchronize: true,
});
