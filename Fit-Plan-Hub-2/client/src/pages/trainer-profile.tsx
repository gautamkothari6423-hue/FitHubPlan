import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Users, Dumbbell, UserPlus, UserMinus, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/header";
import { PlanCard } from "@/components/plan-card";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { PlanWithTrainer, UserPublic } from "@shared/schema";

export default function TrainerProfile() {
  const params = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: trainer, isLoading: trainerLoading } = useQuery<UserPublic & { followerCount: number }>({
    queryKey: ["/api/trainers", params.id],
  });

  const { data: trainerPlans, isLoading: plansLoading } = useQuery<PlanWithTrainer[]>({
    queryKey: ["/api/plans/trainer", params.id],
  });

  const { data: subscriptions } = useQuery<{ planId: string }[]>({
    queryKey: ["/api/subscriptions"],
    enabled: !!user,
  });

  const { data: followedTrainers } = useQuery<UserPublic[]>({
    queryKey: ["/api/follows"],
    enabled: !!user && user.role === "user",
  });

  const isFollowing = followedTrainers?.some((t) => t.id === params.id) || false;
  const subscribedPlanIds = new Set(subscriptions?.map((s) => s.planId) || []);

  const followMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/follows/${params.id}`, {
        method: isFollowing ? "DELETE" : "POST",
        headers: getAuthHeaders(token),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Action failed");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/follows"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trainers", params.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed/following"] });
      toast({
        title: isFollowing ? "Unfollowed" : "Following",
        description: isFollowing
          ? `You unfollowed ${trainer?.name}`
          : `You are now following ${trainer?.name}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Action failed",
        variant: "destructive",
      });
    },
  });

  const handleFollow = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    if (user.role === "trainer") {
      toast({
        title: "Not available",
        description: "Trainers cannot follow other trainers",
        variant: "destructive",
      });
      return;
    }
    followMutation.mutate();
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (trainerLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="max-w-4xl mx-auto">
            <Skeleton className="h-48 w-full rounded-lg mb-6" />
            <div className="flex items-center gap-4 mb-6">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-8 w-48 mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Trainer not found</h1>
          <p className="text-muted-foreground mb-6">This trainer may have been removed or doesn't exist</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = user?.id === trainer.id;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="max-w-5xl mx-auto">
          <div className="relative mb-8">
            <div className="h-48 rounded-lg bg-gradient-to-r from-primary/20 via-primary/10 to-primary/5 overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.2),transparent_50%)]" />
            </div>

            <div className="absolute -bottom-12 left-6 flex items-end gap-4">
              <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
                <AvatarImage src={trainer.avatarUrl || undefined} />
                <AvatarFallback className="text-3xl">
                  {getInitials(trainer.name)}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          <div className="pt-16 pb-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold mb-1" data-testid="text-trainer-name">
                  {trainer.name}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  {trainer.specialization && (
                    <Badge variant="secondary">{trainer.specialization}</Badge>
                  )}
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {trainer.followerCount || 0} followers
                  </span>
                </div>
                {trainer.bio && (
                  <p className="text-muted-foreground mt-4 max-w-xl" data-testid="text-trainer-bio">
                    {trainer.bio}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                {!isOwnProfile && user?.role === "user" && (
                  <Button
                    variant={isFollowing ? "outline" : "default"}
                    onClick={handleFollow}
                    disabled={followMutation.isPending}
                    data-testid="button-follow"
                  >
                    {followMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isFollowing ? (
                      <>
                        <UserMinus className="w-4 h-4 mr-2" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Follow
                      </>
                    )}
                  </Button>
                )}
                {isOwnProfile && (
                  <Link href="/dashboard">
                    <Button>Go to Dashboard</Button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6 text-center">
                <Dumbbell className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{trainerPlans?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Fitness Plans</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{trainer.followerCount || 0}</p>
                <p className="text-sm text-muted-foreground">Followers</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <Mail className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">Pro</p>
                <p className="text-sm text-muted-foreground">Trainer Status</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="plans">
            <TabsList>
              <TabsTrigger value="plans" data-testid="tab-trainer-plans">
                <Dumbbell className="w-4 h-4 mr-2" />
                Plans ({trainerPlans?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="about" data-testid="tab-trainer-about">
                About
              </TabsTrigger>
            </TabsList>

            <TabsContent value="plans" className="mt-6">
              {plansLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-[3/4]" />
                    </Card>
                  ))}
                </div>
              ) : trainerPlans && trainerPlans.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trainerPlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      isSubscribed={subscribedPlanIds.has(plan.id)}
                      showTrainer={false}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <Dumbbell className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No plans yet</h3>
                  <p className="text-muted-foreground">
                    {isOwnProfile
                      ? "Create your first fitness plan to attract subscribers"
                      : "This trainer hasn't created any plans yet"}
                  </p>
                  {isOwnProfile && (
                    <Link href="/dashboard">
                      <Button className="mt-4">Create Your First Plan</Button>
                    </Link>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="about" className="mt-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">About {trainer.name}</h3>
                  {trainer.bio ? (
                    <p className="text-muted-foreground whitespace-pre-wrap">{trainer.bio}</p>
                  ) : (
                    <p className="text-muted-foreground italic">No bio available</p>
                  )}

                  {trainer.specialization && (
                    <div className="mt-6">
                      <h4 className="font-medium mb-2">Specialization</h4>
                      <Badge variant="outline">{trainer.specialization}</Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
