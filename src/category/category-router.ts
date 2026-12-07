import { Hono } from "hono";
import categoryController from "./category-controller.js";

const router = new Hono();

router.get("", categoryController.getAll);
router.get("/:id", categoryController.getById);
router.post("", categoryController.create);
router.put("/:id", categoryController.update);
router.delete("/:id", categoryController.delete);

export default router;
