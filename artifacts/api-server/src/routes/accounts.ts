import { Router, type IRouter } from "express";
import { db, bankAccountsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  LinkAccountBody,
  UnlinkAccountParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const mapAccount = (a: typeof bankAccountsTable.$inferSelect) => ({
  ...a,
  balance: parseFloat(a.balance),
  createdAt: a.createdAt.toISOString(),
});

router.get("/accounts", async (req, res): Promise<void> => {
  try {
    const accounts = await db.select().from(bankAccountsTable);
    res.json(accounts.map(mapAccount));
  } catch (err) {
    req.log.error({ err }, "Failed to list accounts");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/accounts", async (req, res): Promise<void> => {
  try {
    const parsed = LinkAccountBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [account] = await db
      .insert(bankAccountsTable)
      .values({
        ...parsed.data,
        balance: String(parsed.data.balance),
        currency: parsed.data.currency ?? "SAR",
        isDefault: parsed.data.isDefault ?? false,
      })
      .returning();

    res.status(201).json(mapAccount(account));
  } catch (err) {
    req.log.error({ err }, "Failed to link account");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/accounts/:id", async (req, res): Promise<void> => {
  try {
    const params = UnlinkAccountParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [deleted] = await db
      .delete(bankAccountsTable)
      .where(eq(bankAccountsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Account not found" });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "Failed to unlink account");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
