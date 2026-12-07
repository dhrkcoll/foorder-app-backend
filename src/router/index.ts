import { Hono } from "hono";
import userRouter from "../user/user-router.js";
import productRouter from "../products/product-router.js";
import categoryRouter from "../category/category-router.js";
import cartRouter from "../cart/cart-router.js";
import cityRouter from "../city/city-router.js";
import storeRouter from "../store/store-router.js";
import addressRouter from "../address/address-router.js";

const router = new Hono();

// router.route("/user", userRouter);
router.route("/products", productRouter);
router.route("/categories", categoryRouter);
router.route("/cart", cartRouter);
router.route("/cities", cityRouter);
router.route("/stores", storeRouter);
router.route("/addresses", addressRouter);

export default router;
