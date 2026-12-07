import type {
  Cart,
  Ingredient,
  Prisma,
  Product,
  ProductVariant,
  CartItem,
} from "../generated/prisma/client.js";

export interface ICartItemDTO extends CartItem {
  productVariant: ProductVariant & {
    product: Product;
  };
  ingredients: Ingredient[];
}
// export interface ICartDTO extends Cart {
//   cartItems: ICartItemDTO[];
// }

export interface ICartDataDTO {
  productVariantId: string;
  quantity?: number;
  ingredients: Ingredient[];
}

export type CartWithItems = Prisma.CartGetPayload<{
  include: {
    cartItems: {
      orderBy: { createdAt: "desc" };
      include: {
        ingredients: true;
        productVariant: { include: { product: true } };
      };
    };
  };
}>;
interface ICartDTO extends Omit<CartWithItems, "cartItems"> {
  cartItems: NonNullable<CartWithItems["cartItems"]>;
}
