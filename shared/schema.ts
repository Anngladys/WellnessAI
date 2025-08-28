import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("individual"), // individual, hr_manager, admin
  organizationId: varchar("organization_id"),
  preferredLanguage: varchar("preferred_language").default("en"),
  subscriptionTier: varchar("subscription_tier").default("free"), // free, personal, corporate
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const moodEnum = pgEnum('mood_type', ['very_sad', 'sad', 'neutral', 'happy', 'very_happy']);

export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  mood: moodEnum("mood").notNull(),
  language: varchar("language").default("en"),
  aiSummaryFriendly: text("ai_summary_friendly"),
  aiSummaryProfessional: text("ai_summary_professional"),
  aiSuggestions: jsonb("ai_suggestions"),
  isProcessed: boolean("is_processed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  subscriptionTier: varchar("subscription_tier").default("corporate"),
  maxEmployees: integer("max_employees").default(50),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const moodTracking = pgTable("mood_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mood: moodEnum("mood").notNull(),
  date: timestamp("date").defaultNow(),
  notes: text("notes"),
});

export const journalPrompts = pgTable("journal_prompts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  promptEn: text("prompt_en").notNull(),
  promptSw: text("prompt_sw"),
  promptFr: text("prompt_fr"),
  category: varchar("category"), // reflection, gratitude, goals, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tier: varchar("tier").notNull(), // free, personal, corporate
  status: varchar("status").default("active"), // active, cancelled, expired
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  paymentMethod: varchar("payment_method"), // card, mpesa, intasend
  amount: decimal("amount", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("USD"),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  journalEntries: many(journalEntries),
  moodTracking: many(moodTracking),
  subscriptions: many(subscriptions),
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one }) => ({
  user: one(users, {
    fields: [journalEntries.userId],
    references: [users.id],
  }),
}));

export const moodTrackingRelations = relations(moodTracking, ({ one }) => ({
  user: one(users, {
    fields: [moodTracking.userId],
    references: [users.id],
  }),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isProcessed: true,
  aiSummaryFriendly: true,
  aiSummaryProfessional: true,
  aiSuggestions: true,
});

export const insertMoodTrackingSchema = createInsertSchema(moodTracking).omit({
  id: true,
  date: true,
});

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  startDate: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type MoodTracking = typeof moodTracking.$inferSelect;
export type InsertMoodTracking = z.infer<typeof insertMoodTrackingSchema>;
export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type JournalPrompt = typeof journalPrompts.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
