import { pgTable, text, serial, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const investmentFundsTable = pgTable("investment_funds", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  nameAr: text("name_ar").notNull(),
  description: text("description"),
  descriptionAr: text("description_ar"),
  returnRate: numeric("return_rate", { precision: 6, scale: 2 }).notNull(),
  risk: text("risk").notNull(), // 'low' | 'medium' | 'high'
  riskAr: text("risk_ar").notNull(),
  isSharia: boolean("is_sharia").notNull().default(true),
  monthlyContribution: numeric("monthly_contribution", { precision: 12, scale: 2 }).notNull().default("0"),
  totalValue: numeric("total_value", { precision: 12, scale: 2 }).notNull().default("0"),
});

export const insertInvestmentFundSchema = createInsertSchema(investmentFundsTable).omit({
  id: true,
});
export type InsertInvestmentFund = z.infer<typeof insertInvestmentFundSchema>;
export type InvestmentFund = typeof investmentFundsTable.$inferSelect;
