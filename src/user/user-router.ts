import { Hono } from "hono";

const router = new Hono();

router.post("/registration", async (c) => {
  return c.res.json();
});
router.post("/login", async (c) => {
  return c.res.json();
});
router.post("/logout", async (c) => {
  return c.res.json();
});
router.get("/activate/:link", async (c) => {
  return c.res.json();
});
router.get("/refresh", async (c) => {
  return c.res.json();
});

export default router;
