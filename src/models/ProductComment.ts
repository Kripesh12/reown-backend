import { Column, Entity, ManyToOne, OneToMany } from "typeorm";
import { CommonEntity } from ".";
import { Product } from "./Products";
import { User } from "./User";
import { Seller } from "./Seller";

@Entity({ name: "product_comments" })
export class ProductComment extends CommonEntity {
  @Column({ type: "text" })
  message!: string;

  // Buyer OR seller can comment, but we store their type
  @Column({ type: "enum", enum: ["buyer", "seller"] })
  authorType!: "buyer" | "seller";

  @ManyToOne(() => User, { nullable: true })
  buyer!: User | null;

  @ManyToOne(() => Seller, { nullable: true })
  seller!: Seller | null;

  @ManyToOne(() => Product, (product) => product.comments, {
    onDelete: "CASCADE",
  })
  product!: Product;

  @ManyToOne(() => ProductComment, (comment) => comment.replies, {
    nullable: true,
    onDelete: "CASCADE",
  })
  parentComment!: ProductComment | null;

  @OneToMany(() => ProductComment, (comment) => comment.parentComment)
  replies!: ProductComment[];
}
