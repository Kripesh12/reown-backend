import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from "class-validator";

export class sellerSignUpDTO {
  @IsString()
  @IsNotEmpty({ message: "Full name is required" })
  fullName!: string;

  @IsEmail({}, { message: "Invalid email address" })
  email!: string;

  @IsString()
  @Length(6, 20, { message: "Password must be between 6 and 20 character" })
  password!: string;

  @IsOptional()
  @Matches(/^[0-9]{10}$/, { message: "Phone number must be 10 digits" })
  phoneNumber?: string;
}

export class SellerLoginDTO {
  @IsEmail({}, { message: "Invalid email address" })
  email!: string;

  password!: string;
}
