import { Hono } from "hono";
import { cityController } from "./city-controller.js";

const router = new Hono();

router.get("", cityController.getAll);
router.get("/:id", cityController.getOne);
router.post("", cityController.create);
router.put("");

export default router;
