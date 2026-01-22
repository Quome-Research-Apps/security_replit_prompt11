import { 
  households, 
  householdMembers, 
  transactions, 
  budgets, 
  categories,
  type Household, 
  type InsertHousehold, 
  type HouseholdMember,
  type InsertHouseholdMember,
  type Transaction,
  type InsertTransaction,
  type Budget,
  type InsertBudget,
  type Category,
  type InsertCategory,
} from "@shared/schema";
import { users, type User } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, sql, desc, gte, lte } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  getHouseholdByUserId(userId: string): Promise<Household | undefined>;
  getHouseholdByInviteCode(code: string): Promise<Household | undefined>;
  createHousehold(data: InsertHousehold & { ownerId: string }): Promise<Household>;
  
  getHouseholdMembers(householdId: string): Promise<(HouseholdMember & { user: User })[]>;
  addHouseholdMember(data: InsertHouseholdMember): Promise<HouseholdMember>;
  isMemberOfHousehold(userId: string, householdId: string): Promise<boolean>;
  
  getCategories(householdId: string): Promise<Category[]>;
  createCategory(data: InsertCategory): Promise<Category>;
  createDefaultCategories(householdId: string): Promise<void>;
  
  getTransactions(householdId: string, month?: number, year?: number): Promise<(Transaction & { category: Category; user: User })[]>;
  createTransaction(data: InsertTransaction & { userId: string; householdId: string }): Promise<Transaction>;
  deleteTransaction(id: string, householdId: string): Promise<void>;
  
  getBudgets(householdId: string, month?: number, year?: number): Promise<(Budget & { category: Category; spent: number })[]>;
  createBudget(data: InsertBudget & { householdId: string }): Promise<Budget>;
  deleteBudget(id: string, householdId: string): Promise<void>;
  
  getDashboardData(householdId: string): Promise<{
    transactions: (Transaction & { category: Category; user: User })[];
    budgets: (Budget & { category: Category; spent: number })[];
    totalIncome: number;
    totalExpenses: number;
    balance: number;
  }>;
  
  getAnalyticsData(householdId: string): Promise<{
    spendingByCategory: { name: string; value: number; color: string }[];
    spendingByPerson: { name: string; value: number }[];
    monthlyTrend: { month: string; income: number; expenses: number }[];
    totalIncome: number;
    totalExpenses: number;
  }>;
}

const defaultCategories = [
  { name: "Groceries", icon: "shopping-cart", color: "#10b981" },
  { name: "Dining Out", icon: "utensils", color: "#3b82f6" },
  { name: "Transportation", icon: "car", color: "#8b5cf6" },
  { name: "Entertainment", icon: "film", color: "#f59e0b" },
  { name: "Utilities", icon: "zap", color: "#6366f1" },
  { name: "Healthcare", icon: "heart", color: "#ef4444" },
  { name: "Shopping", icon: "shopping-bag", color: "#ec4899" },
  { name: "Salary", icon: "briefcase", color: "#22c55e" },
  { name: "Other Income", icon: "dollar-sign", color: "#14b8a6" },
  { name: "Other", icon: "circle", color: "#6b7280" },
];

export class DatabaseStorage implements IStorage {
  private generateInviteCode(): string {
    return randomBytes(4).toString("hex").toUpperCase();
  }

  async getHouseholdByUserId(userId: string): Promise<Household | undefined> {
    const [member] = await db
      .select()
      .from(householdMembers)
      .where(eq(householdMembers.userId, userId));
    
    if (!member) return undefined;
    
    const [household] = await db
      .select()
      .from(households)
      .where(eq(households.id, member.householdId));
    
    return household;
  }

  async getHouseholdByInviteCode(code: string): Promise<Household | undefined> {
    const [household] = await db
      .select()
      .from(households)
      .where(eq(households.inviteCode, code.toUpperCase()));
    return household;
  }

  async createHousehold(data: InsertHousehold & { ownerId: string }): Promise<Household> {
    const inviteCode = this.generateInviteCode();
    const [household] = await db
      .insert(households)
      .values({ ...data, inviteCode })
      .returning();
    
    await this.addHouseholdMember({
      householdId: household.id,
      userId: data.ownerId,
      role: "owner",
    });
    
    await this.createDefaultCategories(household.id);
    
    return household;
  }

  async getHouseholdMembers(householdId: string): Promise<(HouseholdMember & { user: User })[]> {
    const members = await db
      .select()
      .from(householdMembers)
      .where(eq(householdMembers.householdId, householdId));
    
    const result: (HouseholdMember & { user: User })[] = [];
    for (const member of members) {
      const [user] = await db.select().from(users).where(eq(users.id, member.userId));
      if (user) {
        result.push({ ...member, user });
      }
    }
    return result;
  }

  async addHouseholdMember(data: InsertHouseholdMember): Promise<HouseholdMember> {
    const [member] = await db
      .insert(householdMembers)
      .values(data)
      .returning();
    return member;
  }

  async isMemberOfHousehold(userId: string, householdId: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(householdMembers)
      .where(
        and(
          eq(householdMembers.userId, userId),
          eq(householdMembers.householdId, householdId)
        )
      );
    return !!member;
  }

  async getCategories(householdId: string): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .where(eq(categories.householdId, householdId));
  }

  async createCategory(data: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(data)
      .returning();
    return category;
  }

  async createDefaultCategories(householdId: string): Promise<void> {
    for (const cat of defaultCategories) {
      await db.insert(categories).values({ ...cat, householdId });
    }
  }

  async getTransactions(householdId: string, month?: number, year?: number): Promise<(Transaction & { category: Category; user: User })[]> {
    let query = db
      .select()
      .from(transactions)
      .where(eq(transactions.householdId, householdId))
      .orderBy(desc(transactions.date));
    
    const txns = await query;
    
    const result: (Transaction & { category: Category; user: User })[] = [];
    for (const txn of txns) {
      const [category] = await db.select().from(categories).where(eq(categories.id, txn.categoryId));
      const [user] = await db.select().from(users).where(eq(users.id, txn.userId));
      if (category && user) {
        if (month && year) {
          const txnDate = new Date(txn.date);
          if (txnDate.getMonth() + 1 === month && txnDate.getFullYear() === year) {
            result.push({ ...txn, category, user });
          }
        } else {
          result.push({ ...txn, category, user });
        }
      }
    }
    return result;
  }

  async createTransaction(data: InsertTransaction & { userId: string; householdId: string }): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(data)
      .returning();
    return transaction;
  }

  async deleteTransaction(id: string, householdId: string): Promise<void> {
    await db
      .delete(transactions)
      .where(
        and(
          eq(transactions.id, id),
          eq(transactions.householdId, householdId)
        )
      );
  }

  async getBudgets(householdId: string, month?: number, year?: number): Promise<(Budget & { category: Category; spent: number })[]> {
    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();
    
    const budgetList = await db
      .select()
      .from(budgets)
      .where(
        and(
          eq(budgets.householdId, householdId),
          eq(budgets.month, targetMonth),
          eq(budgets.year, targetYear)
        )
      );
    
    const result: (Budget & { category: Category; spent: number })[] = [];
    for (const budget of budgetList) {
      const [category] = await db.select().from(categories).where(eq(categories.id, budget.categoryId));
      if (category) {
        const txns = await this.getTransactions(householdId, targetMonth, targetYear);
        const spent = txns
          .filter(t => t.categoryId === budget.categoryId && t.type === "expense")
          .reduce((sum, t) => sum + Number(t.amount), 0);
        result.push({ ...budget, category, spent });
      }
    }
    return result;
  }

  async createBudget(data: InsertBudget & { householdId: string }): Promise<Budget> {
    const [budget] = await db
      .insert(budgets)
      .values(data)
      .returning();
    return budget;
  }

  async deleteBudget(id: string, householdId: string): Promise<void> {
    await db
      .delete(budgets)
      .where(
        and(
          eq(budgets.id, id),
          eq(budgets.householdId, householdId)
        )
      );
  }

  async getDashboardData(householdId: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    
    const txns = await this.getTransactions(householdId, month, year);
    const budgetList = await this.getBudgets(householdId, month, year);
    
    const totalIncome = txns
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const totalExpenses = txns
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    return {
      transactions: txns.slice(0, 10),
      budgets: budgetList,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
    };
  }

  async getAnalyticsData(householdId: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    
    const txns = await this.getTransactions(householdId, month, year);
    
    const categoryTotals = new Map<string, { name: string; value: number; color: string }>();
    const personTotals = new Map<string, { name: string; value: number }>();
    
    for (const txn of txns) {
      if (txn.type === "expense") {
        const key = txn.categoryId;
        const existing = categoryTotals.get(key);
        if (existing) {
          existing.value += Number(txn.amount);
        } else {
          categoryTotals.set(key, {
            name: txn.category.name,
            value: Number(txn.amount),
            color: txn.category.color,
          });
        }
        
        const personKey = txn.userId;
        const existingPerson = personTotals.get(personKey);
        const personName = txn.user.firstName || txn.user.email || "Unknown";
        if (existingPerson) {
          existingPerson.value += Number(txn.amount);
        } else {
          personTotals.set(personKey, {
            name: personName,
            value: Number(txn.amount),
          });
        }
      }
    }
    
    const allTxns = await this.getTransactions(householdId);
    const monthlyData = new Map<string, { month: string; income: number; expenses: number }>();
    
    for (const txn of allTxns) {
      const date = new Date(txn.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthName = date.toLocaleString("default", { month: "short", year: "2-digit" });
      
      const existing = monthlyData.get(key);
      const amount = Number(txn.amount);
      
      if (existing) {
        if (txn.type === "income") {
          existing.income += amount;
        } else {
          existing.expenses += amount;
        }
      } else {
        monthlyData.set(key, {
          month: monthName,
          income: txn.type === "income" ? amount : 0,
          expenses: txn.type === "expense" ? amount : 0,
        });
      }
    }
    
    const sortedMonthly = Array.from(monthlyData.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([, data]) => data);
    
    const totalIncome = txns
      .filter(t => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    const totalExpenses = txns
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    return {
      spendingByCategory: Array.from(categoryTotals.values()),
      spendingByPerson: Array.from(personTotals.values()),
      monthlyTrend: sortedMonthly,
      totalIncome,
      totalExpenses,
    };
  }
}

export const storage = new DatabaseStorage();
