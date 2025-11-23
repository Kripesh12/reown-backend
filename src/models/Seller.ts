import { Column, Entity, OneToMany } from "typeorm";
import { CommonEntity } from ".";
import { Product } from "./Products";

@Entity({ name: "sellers" })
export class Seller extends CommonEntity {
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

  @Column({ nullable: true })
  phoneNumber?: string;

  @Column({ type: "decimal", precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ type: "timestamp", nullable: true })
  lastLoginAt?: Date;

  @OneToMany(() => Product, (item) => item.seller)
  product!: Product[];

  getAverageRatingLabel(): string {
    if (this.rating >= 4.5) return "Top Rated Seller";
    if (this.rating >= 3) return "Trusted Seller";
    return "New Seller";
  }
}
