import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import { AppDataSource } from "./config/data-source";
import { errorMiddleware } from "./middlewares/error.middleware";
import { HttpException } from "./utils/HttpException";

// Routes
import sellerAuthRoute from "./routes/seller/auth.routes";
import productRoutes from "./routes/seller/product.routes";
import categoryRoutes from "./routes/seller/category.routes";
import userAuthRoute from "./routes/buyer/auth.routes";
import chatRoutes from "./routes/chat.routes";

// Socket Handler
import { chatSocketHandler } from "./sockets/chat.socket";
import { commentRouter } from "./routes/comments.routes";
import { modelsRouter } from "./routes/models.routes";

dotenv.config();

const app: Application = express();
const port = process.env.PORT || 3000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: "*" }));
app.use(express.json());

// Register routes
app.use("/api/v1/auth/seller", sellerAuthRoute);
app.use("/api/v1/auth/buyer", userAuthRoute);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/category", categoryRoutes);
app.use("/api/v1/chats", chatRoutes);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/models", modelsRouter);

//Error handling middleware
app.use("*", (req, res, next) => {
  next(
    new HttpException(404, `Route ${req.method} ${req.originalUrl} not found`)
  );
});
app.use(errorMiddleware);

app.get("/", (_req, res) => {
  res.send("Express server with TypeScript + Socket.IO");
});

AppDataSource.initialize()
  .then(() => {
    console.log("✅ Database connected");
    io.on("connection", (socket) => chatSocketHandler(io, socket));

    server.listen(port, () => {
      console.log(`🚀 Server running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("❌ Database connection error:", error);
  });
