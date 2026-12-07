/*
  Warnings:

  - You are about to drop the column `calories` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `carbs` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `fats` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `protein` on the `products` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "product_variants" ADD COLUMN     "calories" DOUBLE PRECISION,
ADD COLUMN     "carbs" DOUBLE PRECISION,
ADD COLUMN     "fats" DOUBLE PRECISION,
ADD COLUMN     "protein" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "calories",
DROP COLUMN "carbs",
DROP COLUMN "fats",
DROP COLUMN "protein";
