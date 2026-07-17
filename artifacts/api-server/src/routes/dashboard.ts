import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { transactionsTable } from "@workspace/db";
import { sql, gte, and, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const allTransactions = await db.select().from(transactionsTable);
    const monthlyTransactions = allTransactions.filter(
      (t) => t.date >= startOfMonth,
    );

    const totalBalance = allTransactions.reduce((sum, t) => {
      const amount = parseFloat(t.amount);
      return t.type === "income" ? sum + amount : sum - amount;
    }, 0);

    const monthlyIncome = monthlyTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const monthlyExpenses = monthlyTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const savingsRate =
      monthlyIncome > 0
        ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100
        : 0;

    const recentTransactions = allTransactions
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5)
      .map((t) => ({
        ...t,
        amount: parseFloat(t.amount),
        accountId: t.accountId ?? null,
        createdAt: t.createdAt.toISOString(),
      }));

    res.json({
      totalBalance: Math.max(0, totalBalance),
      monthlyIncome,
      monthlyExpenses,
      savingsRate: Math.max(0, savingsRate),
      recentTransactions,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/spending-by-category", async (req, res): Promise<void> => {
  try {
    const expenses = await db
      .select()
      .from(transactionsTable)
      .where(eq(transactionsTable.type, "expense"));

    const totalExpenses = expenses.reduce(
      (sum, t) => sum + parseFloat(t.amount),
      0,
    );

    const byCategory: Record<string, { amount: number; categoryAr: string }> =
      {};
    for (const t of expenses) {
      if (!byCategory[t.category]) {
        byCategory[t.category] = { amount: 0, categoryAr: t.categoryAr };
      }
      byCategory[t.category].amount += parseFloat(t.amount);
    }

    const colors = [
      "#2D6A4F",
      "#40916C",
      "#52B788",
      "#74C69D",
      "#95D5B2",
      "#B7E4C7",
    ];
    const result = Object.entries(byCategory).map(
      ([category, { amount, categoryAr }], i) => ({
        category,
        categoryAr,
        amount,
        percentage:
          totalExpenses > 0
            ? Math.round((amount / totalExpenses) * 100)
            : 0,
        color: colors[i % colors.length],
      }),
    );

    res.json(result.sort((a, b) => b.amount - a.amount));
  } catch (err) {
    req.log.error({ err }, "Failed to get spending by category");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/monthly-trend", async (req, res): Promise<void> => {
  try {
    const allTransactions = await db.select().from(transactionsTable);

    const months: Record<string, { income: number; expenses: number }> = {};
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] = { income: 0, expenses: 0 };
    }

    for (const t of allTransactions) {
      const monthKey = t.date.substring(0, 7);
      if (months[monthKey]) {
        const amount = parseFloat(t.amount);
        if (t.type === "income") {
          months[monthKey].income += amount;
        } else {
          months[monthKey].expenses += amount;
        }
      }
    }

    const arabicMonths = [
      "يناير", "فبراير", "مارس", "إبريل", "مايو", "يونيو",
      "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
    ];

    const result = Object.entries(months).map(([key, data]) => {
      const [year, month] = key.split("-");
      return {
        month: arabicMonths[parseInt(month) - 1],
        income: data.income,
        expenses: data.expenses,
      };
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get monthly trend");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
