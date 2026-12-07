/*
  Warnings:

  - You are about to drop the column `product_id` on the `cart_item` table. All the data in the column will be lost.
  - Added the required column `product_variant_id` to the `cart_item` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "cart_item" DROP COLUMN "product_id",
ADD COLUMN     "product_variant_id" TEXT NOT NULL;
