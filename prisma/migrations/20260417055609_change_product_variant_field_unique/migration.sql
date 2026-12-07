/*
  Warnings:

  - A unique constraint covering the columns `[size_id,pizza_type_id]` on the table `product_variants` will be added. If there are existing duplicate values, this will fail.
  - Made the column `size_id` on table `product_variants` required. This step will fail if there are existing NULL values in that column.
  - Made the column `pizza_type_id` on table `product_variants` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_pizza_type_id_fkey";

-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_size_id_fkey";

-- DropIndex
DROP INDEX "product_variants_product_id_size_id_pizza_type_id_key";

-- AlterTable
ALTER TABLE "product_variants" ALTER COLUMN "sku" DROP NOT NULL,
ALTER COLUMN "stock" DROP NOT NULL,
ALTER COLUMN "size_id" SET NOT NULL,
ALTER COLUMN "pizza_type_id" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_size_id_pizza_type_id_key" ON "product_variants"("size_id", "pizza_type_id");

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_size_id_fkey" FOREIGN KEY ("size_id") REFERENCES "product_sizes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_pizza_type_id_fkey" FOREIGN KEY ("pizza_type_id") REFERENCES "pizza_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
