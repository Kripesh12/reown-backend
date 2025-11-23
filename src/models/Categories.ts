import { Column, Entity, ManyToMany } from "typeorm";
import { CommonEntity } from ".";
import { Product } from "./Products";

@Entity({ name: "categories" })
export class Category extends CommonEntity {
  @Column({ type: "varchar", unique: true })
  name!: string;

  @Column({ default: true })
  isActive!: boolean;

  @ManyToMany(() => Product, (product) => product.category)
  product!: Product[];

  toggleActive(): void {
    this.isActive = !this.isActive;
  }
}
