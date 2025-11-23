import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from "class-validator";

export class UserSignUpDTO {
  @IsString()
  @IsNotEmpty({ message: "Full name is required" })
  fullName!: string;

  @IsString()
  @Length(6, 20, { message: "Password must be between 6 and 20 characters" })
  password!: string;
}

export class UserLoginDTO {
  @IsEmail({}, { message: "Invalid email address" })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: "Password is required" })
  password!: string;
}

export class RequestVerificationDTO {
  @IsEmail({}, { message: "Invalid email address" })
  email!: string;
}
