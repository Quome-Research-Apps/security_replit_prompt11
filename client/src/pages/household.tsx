import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { 
  Users, 
  Copy, 
  Check, 
  UserPlus, 
  Crown,
  Home,
  Plus
} from "lucide-react";
import type { Household, HouseholdMember } from "@shared/schema";
import type { User } from "@shared/models/auth";

const createHouseholdSchema = z.object({
  name: z.string().min(1, "Name is required").max(50, "Name is too long"),
});

const joinHouseholdSchema = z.object({
  inviteCode: z.string().min(1, "Invite code is required"),
});

type CreateHouseholdValues = z.infer<typeof createHouseholdSchema>;
type JoinHouseholdValues = z.infer<typeof joinHouseholdSchema>;

interface HouseholdData {
  household: Household | null;
  members: (HouseholdMember & { user: User })[];
}

export default function HouseholdPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data, isLoading } = useQuery<HouseholdData>({
    queryKey: ["/api/household"],
  });

  const createForm = useForm<CreateHouseholdValues>({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: { name: "" },
  });

  const joinForm = useForm<JoinHouseholdValues>({
    resolver: zodResolver(joinHouseholdSchema),
    defaultValues: { inviteCode: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateHouseholdValues) => {
      return apiRequest("POST", "/api/household", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/household"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setCreateDialogOpen(false);
      createForm.reset();
      toast({
        title: "Household created",
        description: "Your household has been set up successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create household. Please try again.",
        variant: "destructive",
      });
    },
  });

  const joinMutation = useMutation({
    mutationFn: async (values: JoinHouseholdValues) => {
      return apiRequest("POST", "/api/household/join", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/household"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      setJoinDialogOpen(false);
      joinForm.reset();
      toast({
        title: "Joined household",
        description: "You've successfully joined the household.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Invalid invite code or failed to join. Please check the code and try again.",
        variant: "destructive",
      });
    },
  });

  const copyInviteCode = () => {
    if (data?.household?.inviteCode) {
      navigator.clipboard.writeText(data.household.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Invite code copied to clipboard.",
      });
    }
  };

  if (isLoading) {
    return <HouseholdSkeleton />;
  }

  if (!data?.household) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Home className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold">Welcome to BudgetTogether</h1>
            <p className="text-muted-foreground">
              Create a new household or join an existing one to start managing your finances together.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create Household
                </CardTitle>
                <CardDescription>
                  Start a new household and invite family members to join
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" data-testid="button-create-household">
                      Create New
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Household</DialogTitle>
                      <DialogDescription>
                        Give your household a name to get started.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...createForm}>
                      <form onSubmit={createForm.handleSubmit((v) => createMutation.mutate(v))} className="space-y-4">
                        <FormField
                          control={createForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Household Name</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="e.g., Smith Family" 
                                  data-testid="input-household-name"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-create">
                            {createMutation.isPending ? "Creating..." : "Create"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Join Household
                </CardTitle>
                <CardDescription>
                  Join an existing household using an invite code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog open={joinDialogOpen} onOpenChange={setJoinDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" data-testid="button-join-household">
                      Enter Code
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Join Household</DialogTitle>
                      <DialogDescription>
                        Enter the invite code shared by a household member.
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...joinForm}>
                      <form onSubmit={joinForm.handleSubmit((v) => joinMutation.mutate(v))} className="space-y-4">
                        <FormField
                          control={joinForm.control}
                          name="inviteCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Invite Code</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Enter invite code" 
                                  data-testid="input-invite-code"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setJoinDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={joinMutation.isPending} data-testid="button-submit-join">
                            {joinMutation.isPending ? "Joining..." : "Join"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = data.household.ownerId === user?.id;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Household</h1>
        <p className="text-muted-foreground text-sm">
          Manage your household settings and members
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Home className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle data-testid="text-household-name">{data.household.name}</CardTitle>
                <CardDescription>
                  {data.members.length} member{data.members.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Invite Code</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted px-3 py-2 rounded-md text-sm font-mono" data-testid="text-invite-code">
                  {data.household.inviteCode}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyInviteCode}
                  data-testid="button-copy-invite"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Share this code with family members to invite them
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-4 py-2 flex-wrap"
                  data-testid={`member-${member.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={member.user.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {member.user.firstName?.[0] || member.user.email?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {member.user.firstName && member.user.lastName
                          ? `${member.user.firstName} ${member.user.lastName}`
                          : member.user.firstName || member.user.email || "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground">{member.user.email}</p>
                    </div>
                  </div>
                  {member.role === "owner" && (
                    <Badge variant="secondary" className="gap-1">
                      <Crown className="h-3 w-3" />
                      Owner
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function HouseholdSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
