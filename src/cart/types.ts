type FrontendIngredient = {
  id: string;
  name: string;
  price: number;
  image: string;
  createdAt: string;
  updatedAt: string;
};

type FrontendVariant = {
  id: string;
  sku: string | null;
  price: number;
  stock: number | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fats: number | null;
  productId: string;
  sizeId: string | null;
  pizzaTypeId: string | null;
  createdAt: string;
  updatedAt: string;
};

type FrontendImage = {
  id: string;
  url: string;
  productId: string;
  createdAt: string;
};

export type FrontendProduct = {
  id: string;
  name: string;
  description: string;
  rating: number;
  cookingTime: number;
  categoryId: string;
  createdAt: string;
  updatedAt: string;

  ingredients: FrontendIngredient[];
  variants: FrontendVariant[];
  images: FrontendImage[];
};
