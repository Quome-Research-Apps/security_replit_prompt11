import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, 
  TrendingDown, 
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  Receipt
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import type { Transaction, Budget, Category } from "@shared/schema";
import type { User } from "@shared/models/auth";

interface DashboardData {
  transactions: (Transaction & { category: Category; user: User })[];
  budgets: (Budget & { category: Category; spent: number })[];
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export default function Dashboard() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const { transactions = [], budgets = [], totalIncome = 0, totalExpenses = 0, balance = 0 } = data || {};

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Your household's financial overview
          </p>
        </div>
        <Button asChild data-testid="button-add-transaction">
          <Link href="/transactions?add=true">
            <Plus className="mr-2 h-4 w-4" />
            Add Transaction
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card data-testid="card-income">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-income">
              ${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-expenses">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <div className="h-8 w-8 rounded-md bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="text-expenses">
              ${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-balance">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <div className={`h-8 w-8 rounded-md flex items-center justify-center ${balance >= 0 ? 'bg-primary/10' : 'bg-destructive/10'}`}>
              <Wallet className={`h-4 w-4 ${balance >= 0 ? 'text-primary' : 'text-destructive'}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div 
              className={`text-2xl font-bold ${balance >= 0 ? 'text-primary' : 'text-destructive'}`}
              data-testid="text-balance"
            >
              ${Math.abs(balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              {balance < 0 && ' (-)'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Budget Progress</CardTitle>
            </div>
            <Button variant="ghost" size="sm" asChild data-testid="link-view-budgets">
              <Link href="/budgets">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgets.length === 0 ? (
              <div className="text-center py-8">
                <Target className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground text-sm">No budgets set</p>
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href="/budgets?add=true">Create a budget</Link>
                </Button>
              </div>
            ) : (
              budgets.slice(0, 4).map((budget) => {
                const percentage = Math.min((budget.spent / Number(budget.amount)) * 100, 100);
                const isOverBudget = budget.spent > Number(budget.amount);
                
                return (
                  <div key={budget.id} className="space-y-2" data-testid={`budget-progress-${budget.id}`}>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: budget.category.color }}
                        />
                        <span className="font-medium">{budget.category.name}</span>
                      </div>
                      <span className={isOverBudget ? 'text-destructive' : 'text-muted-foreground'}>
                        ${budget.spent.toLocaleString('en-US', { minimumFractionDigits: 2 })} / ${Number(budget.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className={`h-2 ${isOverBudget ? '[&>div]:bg-destructive' : ''}`}
                    />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Recent Transactions</CardTitle>
            </div>
            <Button variant="ghost" size="sm" asChild data-testid="link-view-transactions">
              <Link href="/transactions">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground text-sm">No transactions yet</p>
                <Button variant="outline" size="sm" className="mt-3" asChild>
                  <Link href="/transactions?add=true">Add transaction</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((transaction) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center justify-between py-2"
                    data-testid={`transaction-${transaction.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-md flex items-center justify-center"
                        style={{ backgroundColor: `${transaction.category.color}20` }}
                      >
                        {transaction.type === 'income' ? (
                          <ArrowUpRight className="h-5 w-5" style={{ color: transaction.category.color }} />
                        ) : (
                          <ArrowDownRight className="h-5 w-5" style={{ color: transaction.category.color }} />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{transaction.description || transaction.category.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.user?.firstName || 'Unknown'} • {format(new Date(transaction.date), 'MMM d')}
                        </p>
                      </div>
                    </div>
                    <span className={`font-semibold ${transaction.type === 'income' ? 'text-primary' : ''}`}>
                      {transaction.type === 'income' ? '+' : '-'}${Math.abs(Number(transaction.amount)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-16 mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2, 3].map((j) => (
                <div key={j} className="space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-2 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
