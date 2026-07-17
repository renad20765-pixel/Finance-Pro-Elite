import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const offersTable = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleAr: text("title_ar").notNull(),
  description: text("description").notNull(),
  descriptionAr: text("description_ar").notNull(),
  pointsCost: integer("points_cost").notNull(),
  category: text("category").notNull(),
  categoryAr: text("category_ar").notNull(),
  logoUrl: text("logo_url"),
  discount: text("discount"),
  expiresAt: text("expires_at").notNull(), // YYYY-MM-DD
});

export const insertOfferSchema = createInsertSchema(offersTable).omit({ id: true });
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Offer = typeof offersTable.$inferSelect;
