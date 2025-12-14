import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Dumbbell, Users, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/header";
import { PlanCard } from "@/components/plan-card";
import { useAuth } from "@/lib/auth";
import type { PlanWithTrainer, UserPublic } from "@shared/schema";

export default function Landing() {
  const { user } = useAuth();

  const { data: plans, isLoading: plansLoading } = useQuery<PlanWithTrainer[]>({
    queryKey: ["/api/plans"],
  });

  const { data: trainers, isLoading: trainersLoading } = useQuery<UserPublic[]>({
    queryKey: ["/api/trainers"],
  });

  const { data: subscriptions } = useQuery<{ planId: string }[]>({
    queryKey: ["/api/subscriptions"],
    enabled: !!user,
  });

  const subscribedPlanIds = new Set(subscriptions?.map((s) => s.planId) || []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--primary)/0.1),transparent_50%)]" />
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Join 10,000+ fitness enthusiasts
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Transform Your
              <span className="text-primary block mt-2">Fitness Journey</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Connect with expert trainers, access personalized workout plans, and achieve your fitness goals with FitPlanHub.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="text-lg px-8" data-testid="button-get-started-hero">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="#plans">
                <Button size="lg" variant="outline" className="text-lg px-8" data-testid="button-browse-plans-hero">
                  Browse Plans
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 border-y bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Users, value: "10K+", label: "Active Users" },
              { icon: Dumbbell, value: "500+", label: "Workout Plans" },
              { icon: Star, value: "200+", label: "Expert Trainers" },
              { icon: TrendingUp, value: "95%", label: "Success Rate" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-primary" />
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="plans" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Fitness Plans</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover plans crafted by certified trainers to help you reach your goals
            </p>
          </div>

          {plansLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[3/4]" />
                </Card>
              ))}
            </div>
          ) : plans && plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {plans.slice(0, 6).map((plan) => (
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
              <h3 className="text-xl font-semibold mb-2">No Plans Yet</h3>
              <p className="text-muted-foreground mb-6">Be the first to create a fitness plan!</p>
              <Link href="/signup">
                <Button>Become a Trainer</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Our Trainers</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Learn from certified professionals who are passionate about your success
            </p>
          </div>

          {trainersLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="p-4">
                  <Skeleton className="w-20 h-20 rounded-full mx-auto mb-4" />
                  <Skeleton className="h-5 w-24 mx-auto mb-2" />
                  <Skeleton className="h-4 w-32 mx-auto" />
                </Card>
              ))}
            </div>
          ) : trainers && trainers.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {trainers.slice(0, 4).map((trainer) => (
                <Link key={trainer.id} href={`/trainer/${trainer.id}`}>
                  <Card className="p-6 text-center hover-elevate cursor-pointer" data-testid={`card-trainer-${trainer.id}`}>
                    <div className="w-20 h-20 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center overflow-hidden">
                      {trainer.avatarUrl ? (
                        <img src={trainer.avatarUrl} alt={trainer.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl font-bold text-primary">
                          {trainer.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold mb-1">{trainer.name}</h3>
                    <p className="text-sm text-muted-foreground">{trainer.specialization || "Fitness Coach"}</p>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No trainers available yet</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                title: "Choose Your Plan",
                description: "Browse hundreds of plans from expert trainers and find the perfect fit for your goals.",
              },
              {
                step: "02",
                title: "Subscribe & Access",
                description: "Subscribe to unlock full plan details, workout routines, and nutrition guides.",
              },
              {
                step: "03",
                title: "Achieve Your Goals",
                description: "Follow your personalized plan and track your progress to success.",
              },
            ].map((item, i) => (
              <Card key={i} className="p-8 text-center relative overflow-visible">
                <div className="text-6xl font-bold text-primary/10 absolute -top-4 left-4">
                  {item.step}
                </div>
                <CardContent className="pt-8 px-0">
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join thousands of people who have transformed their lives with FitPlanHub
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="text-lg px-8" data-testid="button-start-training">
                Start Training Today
              </Button>
            </Link>
            <Link href="/signup?role=trainer">
              <Button size="lg" variant="outline" className="text-lg px-8 border-primary-foreground/30 text-primary-foreground backdrop-blur-sm" data-testid="button-become-trainer">
                Become a Trainer
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 FitPlanHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
