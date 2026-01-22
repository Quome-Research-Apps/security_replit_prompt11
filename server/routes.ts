import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { insertTransactionSchema, insertBudgetSchema, insertCategorySchema, insertHouseholdSchema } from "@shared/schema";
import { z } from "zod";

const joinHouseholdSchema = z.object({
  inviteCode: z.string().min(1, "Invite code is required"),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json({ household: null, members: [] });
      }
      
      const members = await storage.getHouseholdMembers(household.id);
      res.json({ household, members });
    } catch (error) {
      console.error("Error fetching household:", error);
      res.status(500).json({ message: "Failed to fetch household" });
    }
  });

  app.post("/api/household", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existingHousehold = await storage.getHouseholdByUserId(userId);
      
      if (existingHousehold) {
        return res.status(400).json({ message: "You already belong to a household" });
      }
      
      const result = insertHouseholdSchema.safeParse({ ...req.body, ownerId: userId });
      if (!result.success) {
        return res.status(400).json({ message: "Invalid household data", errors: result.error.issues });
      }
      
      const household = await storage.createHousehold({ name: result.data.name, ownerId: userId });
      res.json(household);
    } catch (error) {
      console.error("Error creating household:", error);
      res.status(500).json({ message: "Failed to create household" });
    }
  });

  app.post("/api/household/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const existingHousehold = await storage.getHouseholdByUserId(userId);
      
      if (existingHousehold) {
        return res.status(400).json({ message: "You already belong to a household" });
      }
      
      const result = joinHouseholdSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid invite code", errors: result.error.issues });
      }
      
      const household = await storage.getHouseholdByInviteCode(result.data.inviteCode);
      if (!household) {
        return res.status(404).json({ message: "Invalid invite code" });
      }
      
      await storage.addHouseholdMember({
        householdId: household.id,
        userId,
        role: "member",
      });
      
      res.json({ message: "Successfully joined household" });
    } catch (error) {
      console.error("Error joining household:", error);
      res.status(500).json({ message: "Failed to join household" });
    }
  });

  app.get("/api/dashboard", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json({
          transactions: [],
          budgets: [],
          totalIncome: 0,
          totalExpenses: 0,
          balance: 0,
        });
      }
      
      const data = await storage.getDashboardData(household.id);
      res.json(data);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json({ transactions: [], categories: [] });
      }
      
      const transactions = await storage.getTransactions(household.id);
      const categories = await storage.getCategories(household.id);
      res.json({ transactions, categories });
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.status(400).json({ message: "You need to create or join a household first" });
      }
      
      const result = insertTransactionSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid transaction data", errors: result.error.issues });
      }
      
      const transaction = await storage.createTransaction({
        ...result.data,
        userId,
        householdId: household.id,
      });
      
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(500).json({ message: "Failed to create transaction" });
    }
  });

  app.delete("/api/transactions/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.status(400).json({ message: "Household not found" });
      }
      
      await storage.deleteTransaction(req.params.id, household.id);
      res.json({ message: "Transaction deleted" });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  app.get("/api/budgets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json({ budgets: [], categories: [] });
      }
      
      const budgets = await storage.getBudgets(household.id);
      const categories = await storage.getCategories(household.id);
      res.json({ budgets, categories });
    } catch (error) {
      console.error("Error fetching budgets:", error);
      res.status(500).json({ message: "Failed to fetch budgets" });
    }
  });

  app.post("/api/budgets", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.status(400).json({ message: "You need to create or join a household first" });
      }
      
      const result = insertBudgetSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid budget data", errors: result.error.issues });
      }
      
      const budget = await storage.createBudget({
        ...result.data,
        householdId: household.id,
      });
      
      res.json(budget);
    } catch (error) {
      console.error("Error creating budget:", error);
      res.status(500).json({ message: "Failed to create budget" });
    }
  });

  app.delete("/api/budgets/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.status(400).json({ message: "Household not found" });
      }
      
      await storage.deleteBudget(req.params.id, household.id);
      res.json({ message: "Budget deleted" });
    } catch (error) {
      console.error("Error deleting budget:", error);
      res.status(500).json({ message: "Failed to delete budget" });
    }
  });

  app.get("/api/categories", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json([]);
      }
      
      const categories = await storage.getCategories(household.id);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/analytics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const household = await storage.getHouseholdByUserId(userId);
      
      if (!household) {
        return res.json({
          spendingByCategory: [],
          spendingByPerson: [],
          monthlyTrend: [],
          totalIncome: 0,
          totalExpenses: 0,
        });
      }
      
      const data = await storage.getAnalyticsData(household.id);
      res.json(data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  return httpServer;
}
