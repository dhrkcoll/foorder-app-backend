import { Hono } from "hono";
import { cartController } from "./cart-controller.js";

const router = new Hono();

router.get("/", cartController.get);
router.post("/", cartController.create);
router.patch("/:id", cartController.update);
router.delete("/:id", cartController.deleteOne);
router.delete("/", cartController.deleteAll);

export default router;
