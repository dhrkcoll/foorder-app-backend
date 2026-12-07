-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_pizza_type_id_fkey";

-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_size_id_fkey";

-- AlterTable
ALTER TABLE "product_variants" ALTER COLUMN "size_id" DROP NOT NULL,
ALTER COLUMN "pizza_type_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_size_id_fkey" FOREIGN KEY ("size_id") REFERENCES "product_sizes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_pizza_type_id_fkey" FOREIGN KEY ("pizza_type_id") REFERENCES "pizza_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;
