import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { CommonEntity } from "./";
import { Seller } from "./Seller";
import { Category } from "./Categories";
import { ProductImage } from "./ProductImage";
import { ProductComment } from "./ProductComment";

export enum ProductCondition {
  NEW = "new",
  LIKE_NEW = "like_new",
  EXCELLENT = "excellent",
  GOOD = "good",
  FAIR = "fair",
  POOR = "poor",
}

export enum ProductStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  SOLD = "sold",
  INACTIVE = "inactive",
  DELETED = "deleted",
}

@Entity({ name: "products" })
export class Product extends CommonEntity {
  @Column({ type: "varchar" })
  title!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price!: string;

  @Column({ type: "text" })
  location!: string;

  @Column({
    type: "enum",
    enum: ProductCondition,
  })
  condition!: ProductCondition;

  @Column({ type: "decimal", precision: 10, scale: 7 })
  latitude!: number;

  @Column({ type: "decimal", precision: 10, scale: 7 })
  longitude!: number;

  @ManyToOne(() => Seller, (item) => item.product, { onDelete: "CASCADE" })
  seller!: Seller;

  @ManyToMany(() => Category, (category) => category.product)
  @JoinTable()
  category!: Category[];

  @OneToMany(() => ProductImage, (image) => image.product, {
    onDelete: "CASCADE",
  })
  images!: ProductImage[];

  @Column({
    type: "enum",
    enum: ProductStatus,
  })
  status!: ProductStatus;

  @OneToMany(() => ProductComment, (comment) => comment.product)
  comments!: ProductComment[];

  @Column({ default: 0 })
  viewCount!: number;

  getFormattedPrice(): string {
    return `$${Number(this.price).toFixed(2)}`;
  }
}
