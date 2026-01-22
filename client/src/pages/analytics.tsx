import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, PieChart, TrendingUp } from "lucide-react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
} from "recharts";

interface AnalyticsData {
  spendingByCategory: { name: string; value: number; color: string }[];
  spendingByPerson: { name: string; value: number }[];
  monthlyTrend: { month: string; income: number; expenses: number }[];
  totalIncome: number;
  totalExpenses: number;
}

export default function Analytics() {
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return <AnalyticsSkeleton />;
  }

  const { spendingByCategory = [], spendingByPerson = [], monthlyTrend = [], totalIncome = 0, totalExpenses = 0 } = data || {};

  const hasData = spendingByCategory.length > 0 || spendingByPerson.length > 0 || monthlyTrend.length > 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-muted-foreground text-sm">
          Insights into your household's financial health
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-analytics-income">
              ${totalIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="text-analytics-expenses">
              ${totalExpenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
      </div>

      {!hasData ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="font-medium mb-1">No data yet</h3>
            <p className="text-muted-foreground text-sm text-center max-w-sm">
              Start adding transactions to see your spending analytics and trends.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="category" className="space-y-4">
          <TabsList>
            <TabsTrigger value="category" data-testid="tab-category">
              <PieChart className="h-4 w-4 mr-2" />
              By Category
            </TabsTrigger>
            <TabsTrigger value="person" data-testid="tab-person">
              <BarChart3 className="h-4 w-4 mr-2" />
              By Person
            </TabsTrigger>
            <TabsTrigger value="trend" data-testid="tab-trend">
              <TrendingUp className="h-4 w-4 mr-2" />
              Cash Flow
            </TabsTrigger>
          </TabsList>

          <TabsContent value="category">
            <Card>
              <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
              </CardHeader>
              <CardContent>
                {spendingByCategory.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No expense data available
                  </div>
                ) : (
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={spendingByCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={80}
                          outerRadius={140}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name} (${(percent * 100).toFixed(0)}%)`
                          }
                          labelLine={false}
                        >
                          {spendingByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) =>
                            `$${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                          }
                        />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="person">
            <Card>
              <CardHeader>
                <CardTitle>Spending by Household Member</CardTitle>
              </CardHeader>
              <CardContent>
                {spendingByPerson.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No expense data available
                  </div>
                ) : (
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={spendingByPerson} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          type="number"
                          tickFormatter={(value) => `$${value}`}
                          className="text-muted-foreground"
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={100}
                          className="text-muted-foreground"
                        />
                        <Tooltip
                          formatter={(value: number) =>
                            `$${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                          }
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            borderColor: "hsl(var(--border))",
                            borderRadius: "0.5rem",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          fill="hsl(var(--primary))"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trend">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Cash Flow</CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyTrend.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    Not enough data for trend analysis
                  </div>
                ) : (
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-muted-foreground" />
                        <YAxis
                          tickFormatter={(value) => `$${value}`}
                          className="text-muted-foreground"
                        />
                        <Tooltip
                          formatter={(value: number) =>
                            `$${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                          }
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            borderColor: "hsl(var(--border))",
                            borderRadius: "0.5rem",
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="income"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--primary))" }}
                          name="Income"
                        />
                        <Line
                          type="monotone"
                          dataKey="expenses"
                          stroke="hsl(var(--destructive))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--destructive))" }}
                          name="Expenses"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
