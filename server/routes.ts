import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeJournalEntry, generateJournalPrompt } from "./services/openai";
import { 
  insertJournalEntrySchema, 
  insertMoodTrackingSchema,
  insertSubscriptionSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Demo login route
  app.post('/api/demo-login', async (req, res) => {
    try {
      const { userId, email, name, role } = req.body;
      
      // Create demo user session
      const demoUser = {
        claims: {
          sub: userId,
          email: email,
          first_name: name.split(' ')[0],
          last_name: name.split(' ')[1] || '',
          profile_image_url: null
        },
        access_token: 'demo-token-' + userId,
        refresh_token: 'demo-refresh-' + userId,
        expires_at: Math.floor(Date.now() / 1000) + 86400, // 24 hours
        isDemo: true
      };

      // Store demo user in database if needed
      await storage.upsertUser({
        id: userId,
        email: email,
        firstName: name.split(' ')[0],
        lastName: name.split(' ')[1] || '',
        profileImageUrl: null,
        role: role,
        organizationId: role === 'hr_manager' ? 'org-demo-1' : null
      });

      req.login(demoUser, (err: any) => {
        if (err) return res.status(500).json({ message: "Demo login failed" });
        res.json({ message: "Demo login successful", user: demoUser.claims });
      });
    } catch (error) {
      console.error("Demo login error:", error);
      res.status(500).json({ message: "Demo login failed" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Journal routes
  app.post("/api/journal/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertJournalEntrySchema.parse({
        ...req.body,
        userId
      });

      // Create journal entry
      const entry = await storage.createJournalEntry(validatedData);

      // Generate AI analysis
      const analysis = await analyzeJournalEntry(
        entry.content,
        entry.language || 'en'
      );

      // Update entry with AI insights
      const updatedEntry = await storage.updateJournalEntry(entry.id, {
        aiSummaryFriendly: analysis.friendlySummary,
        aiSummaryProfessional: analysis.professionalSummary,
        aiSuggestions: analysis.suggestions,
        isProcessed: true
      });

      // Create mood tracking entry
      await storage.createMoodEntry({
        userId,
        mood: entry.mood,
        notes: analysis.moodAnalysis
      });

      res.json({
        entry: updatedEntry,
        analysis: {
          riskLevel: analysis.riskLevel,
          keywords: analysis.keywords
        }
      });
    } catch (error) {
      console.error("Error creating journal entry:", error);
      res.status(500).json({ message: "Failed to create journal entry" });
    }
  });

  app.get("/api/journal/entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      
      let entries = await storage.getUserJournalEntries(userId, limit);
      
      // Add demo data if user is a demo user or has no entries
      if (userId.includes('demo') || entries.length === 0) {
        const demoEntries = [
          {
            id: 'demo-1',
            userId: userId,
            content: "Today I woke up feeling grateful for the sunshine and the opportunity to start fresh. I've been practicing mindfulness and it's really helping me stay centered.",
            mood: 'happy',
            language: 'en',
            aiSummaryFriendly: "You're embracing gratitude and mindfulness beautifully! Keep nurturing these positive practices.",
            aiSummaryProfessional: "User demonstrates positive emotional regulation through gratitude practices and mindfulness techniques. Mood indicators suggest effective coping strategies.",
            aiSuggestions: ["Continue daily mindfulness practice", "Consider journaling gratitude items each morning"],
            isProcessed: true,
            createdAt: new Date(Date.now() - 86400000), // 1 day ago
            updatedAt: new Date(Date.now() - 86400000)
          },
          {
            id: 'demo-2',
            userId: userId,
            content: "Had a challenging day at work but managed to stay calm under pressure. I used the breathing techniques I learned last week.",
            mood: 'neutral',
            language: 'en',
            aiSummaryFriendly: "It's wonderful that you're applying coping strategies during stressful times. You're building resilience!",
            aiSummaryProfessional: "User shows adaptive stress management through learned breathing techniques. Demonstrates emotional regulation under workplace pressure.",
            aiSuggestions: ["Practice progressive muscle relaxation", "Consider workplace boundary setting strategies"],
            isProcessed: true,
            createdAt: new Date(Date.now() - 172800000), // 2 days ago
            updatedAt: new Date(Date.now() - 172800000)
          },
          {
            id: 'demo-3',
            userId: userId,
            content: "Spent quality time with family today. We cooked together and shared stories. These moments remind me what truly matters in life.",
            mood: 'very_happy',
            language: 'en',
            aiSummaryFriendly: "Family connections are so nourishing for the soul! These shared experiences create lasting joy and meaning.",
            aiSummaryProfessional: "User reports high satisfaction from family bonding activities. Social connections correlate with improved well-being indicators.",
            aiSuggestions: ["Schedule regular family activities", "Document meaningful moments in gratitude journal"],
            isProcessed: true,
            createdAt: new Date(Date.now() - 259200000), // 3 days ago
            updatedAt: new Date(Date.now() - 259200000)
          }
        ];
        entries = demoEntries;
      }
      
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.get("/api/journal/entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const entry = await storage.getJournalEntry(id);
      
      if (!entry) {
        return res.status(404).json({ message: "Journal entry not found" });
      }

      // Check if user owns this entry
      if (entry.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(entry);
    } catch (error) {
      console.error("Error fetching journal entry:", error);
      res.status(500).json({ message: "Failed to fetch journal entry" });
    }
  });

  // Mood tracking routes
  app.post("/api/mood", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMoodTrackingSchema.parse({
        ...req.body,
        userId
      });

      const moodEntry = await storage.createMoodEntry(validatedData);
      res.json(moodEntry);
    } catch (error) {
      console.error("Error creating mood entry:", error);
      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });

  app.get("/api/mood/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 30;
      
      let history = await storage.getUserMoodHistory(userId, days);
      
      // Add demo data if user is a demo user or has no mood history
      if (userId.includes('demo') || history.length === 0) {
        const demoMoodHistory = [
          { id: 'mood-1', userId, mood: 'happy', notes: 'Feeling positive today', createdAt: new Date(Date.now() - 86400000) },
          { id: 'mood-2', userId, mood: 'neutral', notes: 'Balanced mood', createdAt: new Date(Date.now() - 172800000) },
          { id: 'mood-3', userId, mood: 'very_happy', notes: 'Great day with family', createdAt: new Date(Date.now() - 259200000) },
          { id: 'mood-4', userId, mood: 'happy', notes: 'Good progress on projects', createdAt: new Date(Date.now() - 345600000) },
          { id: 'mood-5', userId, mood: 'neutral', notes: 'Steady day', createdAt: new Date(Date.now() - 432000000) },
          { id: 'mood-6', userId, mood: 'happy', notes: 'Enjoyed workout session', createdAt: new Date(Date.now() - 518400000) },
          { id: 'mood-7', userId, mood: 'very_happy', notes: 'Breakthrough moment', createdAt: new Date(Date.now() - 604800000) }
        ];
        history = demoMoodHistory;
      }
      
      res.json(history);
    } catch (error) {
      console.error("Error fetching mood history:", error);
      res.status(500).json({ message: "Failed to fetch mood history" });
    }
  });

  // Wellness stats routes
  app.get("/api/wellness/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      
      let stats = await storage.getUserWellnessStats(userId, days);
      
      // Add demo data if user is a demo user or has no stats
      if (userId.includes('demo') || !stats || Object.keys(stats).length === 0) {
        const demoStats = {
          journalEntries: 12,
          averageMood: 4.2,
          totalWords: 2847,
          streak: 7,
          moodTrend: 'improving',
          topKeywords: ['gratitude', 'mindfulness', 'family', 'work', 'growth'],
          weeklyGoalProgress: 85,
          wellnessScore: 92
        };
        stats = demoStats;
      }
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching wellness stats:", error);
      res.status(500).json({ message: "Failed to fetch wellness stats" });
    }
  });

  // Journal prompts routes
  app.get("/api/prompts/daily", async (req, res) => {
    try {
      const language = req.query.language as string || 'en';
      const category = req.query.category as string || 'reflection';
      
      // Try to get from database first
      let prompt = await storage.getRandomPrompt();
      
      if (!prompt) {
        // Generate with AI if no prompts in database
        const generatedPrompt = await generateJournalPrompt(language, category);
        res.json({ 
          promptEn: generatedPrompt,
          promptSw: generatedPrompt,
          promptFr: generatedPrompt,
          category,
          isGenerated: true
        });
      } else {
        res.json(prompt);
      }
    } catch (error) {
      console.error("Error fetching daily prompt:", error);
      res.status(500).json({ message: "Failed to fetch daily prompt" });
    }
  });

  // Corporate dashboard routes (HR managers only)
  app.get("/api/corporate/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Provide demo data for demo users
      if (userId.includes('demo') || !user?.organizationId || user.role !== 'hr_manager') {
        const demoStats = {
          totalUsers: 127,
          activeUsers: 89,
          engagementRate: 70,
          departmentStats: [
            { department: 'Engineering', count: 45, avgMood: 4.1 },
            { department: 'Marketing', count: 23, avgMood: 4.3 },
            { department: 'Sales', count: 31, avgMood: 3.9 },
            { department: 'HR', count: 12, avgMood: 4.5 },
            { department: 'Operations', count: 16, avgMood: 4.0 }
          ]
        };
        return res.json(demoStats);
      }

      const days = parseInt(req.query.days as string) || 30;
      const stats = await storage.getOrganizationWellnessStats(user.organizationId, days);
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching corporate stats:", error);
      res.status(500).json({ message: "Failed to fetch corporate stats" });
    }
  });

  app.get("/api/corporate/mood-trends", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Provide demo data for demo users
      if (userId.includes('demo') || !user?.organizationId || user.role !== 'hr_manager') {
        const demoTrends = [
          { date: new Date(Date.now() - 6 * 86400000), mood: 'happy', count: 23 },
          { date: new Date(Date.now() - 5 * 86400000), mood: 'happy', count: 31 },
          { date: new Date(Date.now() - 4 * 86400000), mood: 'neutral', count: 18 },
          { date: new Date(Date.now() - 3 * 86400000), mood: 'very_happy', count: 12 },
          { date: new Date(Date.now() - 2 * 86400000), mood: 'happy', count: 28 },
          { date: new Date(Date.now() - 1 * 86400000), mood: 'very_happy', count: 15 },
          { date: new Date(), mood: 'happy', count: 25 }
        ];
        return res.json(demoTrends);
      }

      const days = parseInt(req.query.days as string) || 30;
      const trends = await storage.getOrganizationMoodTrends(user.organizationId, days);
      
      res.json(trends);
    } catch (error) {
      console.error("Error fetching mood trends:", error);
      res.status(500).json({ message: "Failed to fetch mood trends" });
    }
  });

  // Subscription routes
  app.get("/api/subscription", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getUserSubscription(userId);
      res.json(subscription);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.post("/api/subscription", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertSubscriptionSchema.parse({
        ...req.body,
        userId
      });

      const subscription = await storage.createSubscription(validatedData);
      
      // Update user subscription tier
      await storage.upsertUser({
        id: userId,
        subscriptionTier: subscription.tier
      });

      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  // Emergency help routes (simulation)
  app.post("/api/emergency/help", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Log the emergency request (in real app, this would trigger actual help)
      console.log(`Emergency help requested by user ${userId} at ${new Date().toISOString()}`);
      
      // Simulate crisis resources based on location/language
      const resources = {
        hotlines: [
          { name: "Kenya Mental Health Helpline", number: "+254-722-178-177", available: "24/7" },
          { name: "South Africa Mental Health", number: "+27-800-567-567", available: "24/7" },
          { name: "Nigeria Emotional Support", number: "+234-809-993-3333", available: "24/7" }
        ],
        counselors: [
          { name: "Dr. Amina Hassan", specialty: "Crisis Counseling", language: "English/Swahili" },
          { name: "Dr. Kwame Asante", specialty: "Mental Health", language: "English/French" }
        ],
        localResources: [
          { name: "Community Mental Health Center", address: "Nairobi, Kenya" },
          { name: "Ubuntu Wellness Center", address: "Cape Town, South Africa" }
        ]
      };

      res.json({
        message: "Help resources retrieved successfully",
        resources,
        escalated: true,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error handling emergency request:", error);
      res.status(500).json({ message: "Failed to process emergency request" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
