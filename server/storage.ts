import {
  users,
  journalEntries,
  moodTracking,
  organizations,
  journalPrompts,
  subscriptions,
  type User,
  type UpsertUser,
  type JournalEntry,
  type InsertJournalEntry,
  type MoodTracking,
  type InsertMoodTracking,
  type Organization,
  type JournalPrompt,
  type Subscription,
  type InsertSubscription,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, gte, lte, count, avg, sql } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Journal operations
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getUserJournalEntries(userId: string, limit?: number): Promise<JournalEntry[]>;
  updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry>;
  getJournalEntry(id: string): Promise<JournalEntry | undefined>;
  
  // Mood tracking
  createMoodEntry(mood: InsertMoodTracking): Promise<MoodTracking>;
  getUserMoodHistory(userId: string, days?: number): Promise<MoodTracking[]>;
  
  // Organization operations
  getOrganization(id: string): Promise<Organization | undefined>;
  getOrganizationUsers(orgId: string): Promise<User[]>;
  getOrganizationMoodTrends(orgId: string, days?: number): Promise<any[]>;
  
  // Journal prompts
  getRandomPrompt(): Promise<JournalPrompt | undefined>;
  getPromptsByCategory(category: string): Promise<JournalPrompt[]>;
  
  // Subscription operations
  getUserSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  
  // Analytics
  getUserWellnessStats(userId: string, days?: number): Promise<any>;
  getOrganizationWellnessStats(orgId: string, days?: number): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Journal operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db
      .insert(journalEntries)
      .values(entry)
      .returning();
    return journalEntry;
  }

  async getUserJournalEntries(userId: string, limit = 10): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.userId, userId))
      .orderBy(desc(journalEntries.createdAt))
      .limit(limit);
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const [entry] = await db
      .update(journalEntries)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(journalEntries.id, id))
      .returning();
    return entry;
  }

  async getJournalEntry(id: string): Promise<JournalEntry | undefined> {
    const [entry] = await db
      .select()
      .from(journalEntries)
      .where(eq(journalEntries.id, id));
    return entry;
  }

  // Mood tracking
  async createMoodEntry(mood: InsertMoodTracking): Promise<MoodTracking> {
    const [moodEntry] = await db
      .insert(moodTracking)
      .values(mood)
      .returning();
    return moodEntry;
  }

  async getUserMoodHistory(userId: string, days = 30): Promise<MoodTracking[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return await db
      .select()
      .from(moodTracking)
      .where(
        and(
          eq(moodTracking.userId, userId),
          gte(moodTracking.date, startDate)
        )
      )
      .orderBy(asc(moodTracking.date));
  }

  // Organization operations
  async getOrganization(id: string): Promise<Organization | undefined> {
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, id));
    return org;
  }

  async getOrganizationUsers(orgId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.organizationId, orgId));
  }

  async getOrganizationMoodTrends(orgId: string, days = 30): Promise<any[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    return await db
      .select({
        date: moodTracking.date,
        mood: moodTracking.mood,
        count: count(),
      })
      .from(moodTracking)
      .innerJoin(users, eq(users.id, moodTracking.userId))
      .where(
        and(
          eq(users.organizationId, orgId),
          gte(moodTracking.date, startDate)
        )
      )
      .groupBy(moodTracking.date, moodTracking.mood)
      .orderBy(asc(moodTracking.date));
  }

  // Journal prompts
  async getRandomPrompt(): Promise<JournalPrompt | undefined> {
    const [prompt] = await db
      .select()
      .from(journalPrompts)
      .where(eq(journalPrompts.isActive, true))
      .orderBy(sql`RANDOM()`)
      .limit(1);
    return prompt;
  }

  async getPromptsByCategory(category: string): Promise<JournalPrompt[]> {
    return await db
      .select()
      .from(journalPrompts)
      .where(
        and(
          eq(journalPrompts.category, category),
          eq(journalPrompts.isActive, true)
        )
      );
  }

  // Subscription operations
  async getUserSubscription(userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.status, "active")
        )
      )
      .orderBy(desc(subscriptions.startDate))
      .limit(1);
    return subscription;
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [sub] = await db
      .insert(subscriptions)
      .values(subscription)
      .returning();
    return sub;
  }

  // Analytics
  async getUserWellnessStats(userId: string, days = 7): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const entryCount = await db
      .select({ count: count() })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.userId, userId),
          gte(journalEntries.createdAt, startDate)
        )
      );

    const moodStats = await db
      .select({
        avgMood: avg(sql`CASE 
          WHEN ${moodTracking.mood} = 'very_sad' THEN 1
          WHEN ${moodTracking.mood} = 'sad' THEN 2
          WHEN ${moodTracking.mood} = 'neutral' THEN 3
          WHEN ${moodTracking.mood} = 'happy' THEN 4
          WHEN ${moodTracking.mood} = 'very_happy' THEN 5
          ELSE 3
        END`),
      })
      .from(moodTracking)
      .where(
        and(
          eq(moodTracking.userId, userId),
          gte(moodTracking.date, startDate)
        )
      );

    return {
      journalEntries: entryCount[0]?.count || 0,
      averageMood: Number(moodStats[0]?.avgMood || 3),
      period: days,
    };
  }

  async getOrganizationWellnessStats(orgId: string, days = 30): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const totalUsers = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.organizationId, orgId));

    const activeUsers = await db
      .select({ count: count(sql`DISTINCT ${journalEntries.userId}`) })
      .from(journalEntries)
      .innerJoin(users, eq(users.id, journalEntries.userId))
      .where(
        and(
          eq(users.organizationId, orgId),
          gte(journalEntries.createdAt, startDate)
        )
      );

    const departmentStats = await db
      .select({
        department: users.role,
        count: count(),
        avgMood: avg(sql`CASE 
          WHEN ${moodTracking.mood} = 'very_sad' THEN 1
          WHEN ${moodTracking.mood} = 'sad' THEN 2
          WHEN ${moodTracking.mood} = 'neutral' THEN 3
          WHEN ${moodTracking.mood} = 'happy' THEN 4
          WHEN ${moodTracking.mood} = 'very_happy' THEN 5
          ELSE 3
        END`),
      })
      .from(moodTracking)
      .innerJoin(users, eq(users.id, moodTracking.userId))
      .where(
        and(
          eq(users.organizationId, orgId),
          gte(moodTracking.date, startDate)
        )
      )
      .groupBy(users.role);

    return {
      totalUsers: totalUsers[0]?.count || 0,
      activeUsers: activeUsers[0]?.count || 0,
      engagementRate: totalUsers[0]?.count ? (activeUsers[0]?.count / totalUsers[0]?.count) * 100 : 0,
      departmentStats: departmentStats || [],
    };
  }
}

export const storage = new DatabaseStorage();
