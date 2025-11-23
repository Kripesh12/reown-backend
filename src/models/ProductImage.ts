import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { CommonEntity } from ".";
import { Product } from "./Products";

@Entity({ name: "product_images" })
export class ProductImage extends CommonEntity {
  @Column({ type: "varchar" })
  imageUrl!: string;

  @Column({ default: 0 })
  sortOrder!: number;

  @Column({ default: false })
  isPrimary!: boolean;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "product_id" })
  product!: Product;

  @Column({ nullable: true })
  fileSize?: number;

  @Column({ nullable: true })
  mimeType?: string;

  isLargeImage(): boolean {
    return (this.fileSize ?? 0) > 1_000_000;
  }
}
