import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  PiggyBank, 
  Users, 
  TrendingUp, 
  Shield, 
  BarChart3, 
  Wallet,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                <PiggyBank className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg">BudgetTogether</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" asChild data-testid="link-login">
                <a href="/api/login">Log in</a>
              </Button>
              <Button asChild data-testid="link-get-started">
                <a href="/api/login">Get Started</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-16">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                    Manage money{" "}
                    <span className="text-primary">together</span>
                  </h1>
                  <p className="text-lg text-muted-foreground max-w-xl">
                    The collaborative budgeting platform for families and partners. 
                    Track expenses, set shared budgets, and achieve your financial 
                    goals as a team.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" asChild data-testid="button-start-free">
                    <a href="/api/login" className="gap-2">
                      Start for free
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Free forever plan</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Real-time sync</span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="relative bg-card rounded-xl border shadow-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <span className="font-medium">Monthly Overview</span>
                    <span className="text-sm text-muted-foreground">January 2026</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Groceries</span>
                        <span className="text-muted-foreground">$420 / $600</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-[70%] rounded-full bg-primary" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Dining Out</span>
                        <span className="text-muted-foreground">$180 / $300</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-[60%] rounded-full bg-chart-2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Entertainment</span>
                        <span className="text-destructive">$220 / $200</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-full rounded-full bg-destructive" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Transportation</span>
                        <span className="text-muted-foreground">$85 / $250</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div className="h-full w-[34%] rounded-full bg-chart-3" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 bg-card rounded-lg border shadow-lg p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">2 members synced</p>
                    <p className="text-muted-foreground text-xs">Updated just now</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">
                Everything you need to budget smarter
              </h2>
              <p className="text-muted-foreground">
                Powerful features designed for households managing money together
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Shared Workspaces</h3>
                  <p className="text-muted-foreground text-sm">
                    Create a household and invite family members to collaborate 
                    on a single financial dashboard.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                    <Wallet className="h-6 w-6 text-chart-2" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Transaction Tracking</h3>
                  <p className="text-muted-foreground text-sm">
                    Log expenses and income with categories. See who added 
                    each transaction for full transparency.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center mb-4">
                    <TrendingUp className="h-6 w-6 text-chart-3" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Budget Goals</h3>
                  <p className="text-muted-foreground text-sm">
                    Set monthly budgets for each category with real-time 
                    progress bars that update instantly.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center mb-4">
                    <BarChart3 className="h-6 w-6 text-chart-4" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Analytics Dashboard</h3>
                  <p className="text-muted-foreground text-sm">
                    Visualize spending by category and person. Track your 
                    household's income vs expenses over time.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center mb-4">
                    <Shield className="h-6 w-6 text-destructive" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Bank-Level Security</h3>
                  <p className="text-muted-foreground text-sm">
                    Your financial data is encrypted at rest and in transit, 
                    protected against common vulnerabilities.
                  </p>
                </CardContent>
              </Card>
              <Card className="hover-elevate">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <PiggyBank className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Easy Invitations</h3>
                  <p className="text-muted-foreground text-sm">
                    Share a simple invite code with family members to join 
                    your household in seconds.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">
              Ready to take control of your finances?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of families who budget smarter together. 
              Get started in less than a minute.
            </p>
            <Button size="lg" asChild data-testid="button-cta-bottom">
              <a href="/api/login" className="gap-2">
                Create your household
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <PiggyBank className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-sm text-muted-foreground">
                © 2026 BudgetTogether. All rights reserved.
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
