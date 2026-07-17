import { Router, type IRouter } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListTransactionsQueryParams,
  CreateTransactionBody,
  GetTransactionParams,
  UpdateTransactionParams,
  UpdateTransactionBody,
  DeleteTransactionParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/transactions", async (req, res): Promise<void> => {
  try {
    const parsed = ListTransactionsQueryParams.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const { type, category, limit } = parsed.data;

    let query = db.select().from(transactionsTable).orderBy(desc(transactionsTable.date)).$dynamic();

    const allRows = await db.select().from(transactionsTable).orderBy(desc(transactionsTable.date));

    let filtered = allRows;
    if (type && type !== "all") {
      filtered = filtered.filter((t) => t.type === type);
    }
    if (category) {
      filtered = filtered.filter((t) => t.category === category);
    }
    if (limit) {
      filtered = filtered.slice(0, limit);
    }

    res.json(
      filtered.map((t) => ({
        ...t,
        amount: parseFloat(t.amount),
        accountId: t.accountId ?? null,
        createdAt: t.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list transactions");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/transactions", async (req, res): Promise<void> => {
  try {
    const parsed = CreateTransactionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const [transaction] = await db
      .insert(transactionsTable)
      .values({
        ...parsed.data,
        amount: String(parsed.data.amount),
        categoryAr: parsed.data.categoryAr ?? "",
      })
      .returning();

    res.status(201).json({
      ...transaction,
      amount: parseFloat(transaction.amount),
      accountId: transaction.accountId ?? null,
      createdAt: transaction.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/transactions/:id", async (req, res): Promise<void> => {
  try {
    const params = GetTransactionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [transaction] = await db
      .select()
      .from(transactionsTable)
      .where(eq(transactionsTable.id, params.data.id));

    if (!transaction) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.json({
      ...transaction,
      amount: parseFloat(transaction.amount),
      accountId: transaction.accountId ?? null,
      createdAt: transaction.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/transactions/:id", async (req, res): Promise<void> => {
  try {
    const params = UpdateTransactionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const parsed = UpdateTransactionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.amount !== undefined) {
      updateData.amount = String(parsed.data.amount);
    }

    const [transaction] = await db
      .update(transactionsTable)
      .set(updateData)
      .where(eq(transactionsTable.id, params.data.id))
      .returning();

    if (!transaction) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.json({
      ...transaction,
      amount: parseFloat(transaction.amount),
      accountId: transaction.accountId ?? null,
      createdAt: transaction.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/transactions/:id", async (req, res): Promise<void> => {
  try {
    const params = DeleteTransactionParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [deleted] = await db
      .delete(transactionsTable)
      .where(eq(transactionsTable.id, params.data.id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    req.log.error({ err }, "Failed to delete transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
