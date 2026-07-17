import { Router, type IRouter } from "express";
import { db, goalsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateGoalBody,
  UpdateGoalParams,
  UpdateGoalBody,
  DeleteGoalParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const mapGoal = (g: typeof goalsTable.$inferSelect) => ({
  ...g,
  targetAmount: parseFloat(g.targetAmount),
  currentAmount: parseFloat(g.currentAmount),
  createdAt: g.createdAt.toISOString(),
});

router.get("/goals", async (req, res): Promise<void> => {
  try {
    const goals = await db.select().from(goalsTable);
    res.json(goals.map(mapGoal));
  } catch (err) {
    req.log.error({ err }, "Failed to list goals");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/goals", async (req, res): Promise<void> => {
  try {
    const parsed = CreateGoalBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [goal] = await db
      .insert(goalsTable)
      .values({
        ...parsed.data,
        targetAmount: String(parsed.data.targetAmount),
        currentAmount: String(parsed.data.currentAmount),
      })
      .returning();

    res.status(201).json(mapGoal(goal));
  } catch (err) {
    req.log.error({ err }, "Failed to create goal");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/goals/:id", async (req, res): Promise<void> => {
  try {
    const params = UpdateGoalParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = UpdateGoalBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.targetAmount !== undefined) {
      updateData.targetAmount = String(parsed.data.targetAmount);
    }
    if (parsed.data.currentAmount !== undefined) {
      updateData.currentAmount = String(parsed.data.currentAmount);
    }

    const [goal] = await db
      .update(goalsTable)
      .set(updateData)
      .where(eq(goalsTable.id, params.data.id))
      .returning();

    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    res.json(mapGoal(goal));
  } catch (err) {
    req.log.error({ err }, "Failed to update goal");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/goals/:id", async (req, res): Promise<void> => {
  try {
    const params = DeleteGoalParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [deleted] = await db
      .delete(goalsTable)
      .where(eq(goalsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "Failed to delete goal");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
