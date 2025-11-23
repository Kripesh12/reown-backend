export interface JwtPayload {
  id: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      cloudinaryImageUrl?: string[];
      user?: JwtPayload;
    }
  }
}

export {};
