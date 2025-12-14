import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Dumbbell, Users, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { PlanCard } from "@/components/plan-card";
import { useAuth } from "@/lib/auth";
import type { PlanWithTrainer, UserPublic } from "@shared/schema";

export default function UserFeed() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("all");

  if (!user) {
    setLocation("/login");
    return null;
  }

  const { data: allPlans, isLoading: allPlansLoading } = useQuery<PlanWithTrainer[]>({
    queryKey: ["/api/plans"],
  });

  const { data: followingPlans, isLoading: followingPlansLoading } = useQuery<PlanWithTrainer[]>({
    queryKey: ["/api/feed/following"],
    enabled: user.role === "user",
  });

  const { data: subscriptions } = useQuery<{ planId: string }[]>({
    queryKey: ["/api/subscriptions"],
    enabled: !!user,
  });

  const { data: followedTrainers, isLoading: trainersLoading } = useQuery<UserPublic[]>({
    queryKey: ["/api/follows"],
    enabled: user.role === "user",
  });

  const subscribedPlanIds = new Set(subscriptions?.map((s) => s.planId) || []);
  const subscribedPlans = allPlans?.filter((p) => subscribedPlanIds.has(p.id)) || [];

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const isLoading = activeTab === "all" ? allPlansLoading : 
                    activeTab === "following" ? followingPlansLoading : 
                    allPlansLoading;

  const currentPlans = activeTab === "all" ? allPlans :
                       activeTab === "following" ? followingPlans :
                       subscribedPlans;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-1">Your Feed</h1>
              <p className="text-muted-foreground">Discover and follow fitness plans tailored to you</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
              <TabsList className="grid w-full grid-cols-3 max-w-md">
                <TabsTrigger value="all" data-testid="tab-all-plans">
                  <Dumbbell className="w-4 h-4 mr-2" />
                  All Plans
                </TabsTrigger>
                <TabsTrigger value="following" data-testid="tab-following">
                  <Users className="w-4 h-4 mr-2" />
                  Following
                </TabsTrigger>
                <TabsTrigger value="subscribed" data-testid="tab-subscribed">
                  <Filter className="w-4 h-4 mr-2" />
                  Subscribed
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <Card key={i} className="overflow-hidden">
                        <Skeleton className="aspect-[3/4]" />
                      </Card>
                    ))}
                  </div>
                ) : currentPlans && currentPlans.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {currentPlans.map((plan) => (
                      <PlanCard
                        key={plan.id}
                        plan={plan}
                        isSubscribed={subscribedPlanIds.has(plan.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Dumbbell className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">
                      {activeTab === "following" 
                        ? "No plans from followed trainers" 
                        : activeTab === "subscribed"
                        ? "No subscribed plans yet"
                        : "No plans available"}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {activeTab === "following"
                        ? "Follow trainers to see their plans here"
                        : activeTab === "subscribed"
                        ? "Subscribe to plans to access full content"
                        : "Check back later for new fitness plans"}
                    </p>
                    {activeTab !== "all" && (
                      <Button onClick={() => setActiveTab("all")}>
                        Browse All Plans
                      </Button>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          <aside className="lg:w-80 shrink-0">
            <Card className="p-6 sticky top-24">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Following
              </h2>

              {trainersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-24 mb-1" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : followedTrainers && followedTrainers.length > 0 ? (
                <div className="space-y-3">
                  {followedTrainers.map((trainer) => (
                    <Link
                      key={trainer.id}
                      href={`/trainer/${trainer.id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover-elevate cursor-pointer"
                      data-testid={`link-followed-trainer-${trainer.id}`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={trainer.avatarUrl || undefined} />
                        <AvatarFallback>{getInitials(trainer.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{trainer.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {trainer.specialization || "Fitness Coach"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-4">
                    You haven't followed any trainers yet
                  </p>
                  <Link href="/">
                    <Button variant="outline" size="sm">
                      Discover Trainers
                    </Button>
                  </Link>
                </div>
              )}

              <div className="mt-6 pt-6 border-t">
                <h3 className="font-medium mb-3">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-bold">{subscribedPlans.length}</p>
                    <p className="text-xs text-muted-foreground">Subscribed</p>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-bold">{followedTrainers?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Following</p>
                  </div>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
