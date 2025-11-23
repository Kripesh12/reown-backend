import { Column, Entity } from "typeorm";
import { CommonEntity } from ".";

@Entity({ name: "user" })
export class User extends CommonEntity {
  @Column({ type: "varchar" })
  fullName!: string;

  @Column({ type: "varchar", unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ nullable: true })
  profileImage?: string;

  @Column({ default: false })
  isVerified!: boolean;

  @Column({ type: "json", nullable: true })
  preferences?: {
    favoriteCategories?: string[];
    priceRange?: { min: number; max: number };
  };

  getFullNameWithVerification(): string {
    return this.isVerified ? `${this.fullName} ✅` : this.fullName;
  }
}
