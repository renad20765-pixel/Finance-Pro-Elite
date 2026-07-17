import { Router, type IRouter } from "express";
import { db, investmentFundsTable } from "@workspace/db";

const router: IRouter = Router();

const mapFund = (f: typeof investmentFundsTable.$inferSelect) => ({
  ...f,
  returnRate: parseFloat(f.returnRate),
  monthlyContribution: parseFloat(f.monthlyContribution),
  totalValue: parseFloat(f.totalValue),
});

router.get("/investments", async (req, res): Promise<void> => {
  try {
    const funds = await db.select().from(investmentFundsTable);
    res.json(funds.map(mapFund));
  } catch (err) {
    req.log.error({ err }, "Failed to list investments");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/investments/portfolio", async (req, res): Promise<void> => {
  try {
    const funds = await db.select().from(investmentFundsTable);
    const mappedFunds = funds.map(mapFund);

    const totalValue = mappedFunds.reduce((sum, f) => sum + f.totalValue, 0);
    const weightedReturn =
      totalValue > 0
        ? mappedFunds.reduce(
            (sum, f) => sum + (f.returnRate * f.totalValue) / totalValue,
            0,
          )
        : 0;

    res.json({
      totalValue,
      monthlyReturn: weightedReturn / 12,
      annualReturn: weightedReturn,
      funds: mappedFunds,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get portfolio");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
