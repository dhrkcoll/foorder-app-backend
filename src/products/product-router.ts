import { Hono } from "hono";
import productController from "./product-controller.js";

const router = new Hono();

router.get("", productController.getAll);
router.get("/:id", productController.getById);
router.post("", productController.create);
router.put("/:id", productController.update);
router.delete("/:id", productController.delete);

export default router;
