import express, { Request, Response, Router } from "express";

const sellerRouter = Router();

sellerRouter.get("/", (req: Request, res: Response) => {
  return res.send({ title: "Get all seller" });
});

sellerRouter.get("/:id", (req: Request, res: Response) => {
  return res.send({ title: "Get seller by id demo" });
});

export default sellerRouter;
