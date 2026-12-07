import { Hono } from "hono";
import { storeController } from "./store-controller.js";

const router = new Hono();

router.get("", storeController.getAll);
router.get("/:id", storeController.getOne);
router.get("/city/:cityId", storeController.getAllByCityId);
router.post("", storeController.create);
router.put("");

export default router;
