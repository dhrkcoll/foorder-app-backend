import type { CartItem } from "../generated/prisma/client.js";

export const calcTotalCart = (cartItems: CartItem[]) => {
  return cartItems.reduce((total, item) => {
    total += item.quantity * item.productVariant.price;

    return (
      total +
      item.ingredients.reduce((ingredientTotal, ingredient) => {
        return ingredientTotal + ingredient.price;
      }, 0)
    );
  }, 0);
};
