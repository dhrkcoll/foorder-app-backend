/*
  Warnings:

  - A unique constraint covering the columns `[cart_token]` on the table `carts` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "carts_cart_token_key" ON "carts"("cart_token");
