import dotenv from "dotenv";
dotenv.config();

export const jwtConfig = {
  secret: process.env.SECRET as string,
  expiry: process.env.TOKEN_EXPIRY_HOUR as string,
  saltRound: 3,
  passwordsecret: process.env.PASSWORD_SECRET as string,
};
