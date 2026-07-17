import { Router, type IRouter } from "express";
import { db, offersTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/rewards", async (req, res): Promise<void> => {
  try {
    const offers = await db.select().from(offersTable);

    res.json({
      points: 2450,
      tier: "gold",
      tierAr: "ذهبي",
      nextTierPoints: 5000,
      offers: offers,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get rewards");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/rewards/offers", async (req, res): Promise<void> => {
  try {
    const offers = await db.select().from(offersTable);
    res.json(offers);
  } catch (err) {
    req.log.error({ err }, "Failed to list offers");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
