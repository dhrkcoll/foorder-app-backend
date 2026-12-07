import { Hono } from "hono";
import addressController from "./address-controller.js";

const router = new Hono();

router.get("", addressController.getAll);
router.get("/:id", addressController.getById);
router.post("", addressController.create);
router.put("/:id", addressController.update);
router.delete("/:id", addressController.delete);

export default router;
