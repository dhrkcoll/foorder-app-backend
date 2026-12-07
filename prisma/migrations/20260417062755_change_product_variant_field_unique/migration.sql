/*
  Warnings:

  - A unique constraint covering the columns `[product_id,size_id,pizza_type_id]` on the table `product_variants` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "product_variants_size_id_pizza_type_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_product_id_size_id_pizza_type_id_key" ON "product_variants"("product_id", "size_id", "pizza_type_id");
