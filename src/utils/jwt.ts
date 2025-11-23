import jwt, { SignOptions } from "jsonwebtoken";
import type { StringValue } from "ms";
import { jwtConfig } from "../config/jwt.config";

export const sign = (
  payload: any,
  options: SignOptions = { expiresIn: `${jwtConfig.expiry}h` as StringValue }
) => {
  return jwt.sign(payload, jwtConfig.secret, options);
};

export const verify = async (token: string) => {
  try {
    const decoded = jwt.verify(token, jwtConfig.secret);
    return { valid: true, expired: false, decoded };
  } catch (error) {
    console.log("token", token, { error });
    let msg;
    if (error instanceof Error) {
      msg = error.message;
    } else {
      msg = error;
    }
    return {
      valid: false,
      expired: msg === "jwt expired",
      msg: msg,
      decoded: null as null,
    };
  }
};
