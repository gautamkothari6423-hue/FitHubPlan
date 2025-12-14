import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link, useParams, useLocation } from "wouter";
import { ArrowLeft, Clock, Lock, CheckCircle, Loader2, User, DollarSign, Calendar, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Header } from "@/components/header";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { PlanWithTrainer } from "@shared/schema";

export default function PlanDetails() {
  const params = useParams<{ id: string }>();
  const { user, token } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: plan, isLoading: planLoading } = useQuery<PlanWithTrainer>({
    queryKey: ["/api/plans", params.id],
  });

  const { data: subscriptions } = useQuery<{ planId: string }[]>({
    queryKey: ["/api/subscriptions"],
    enabled: !!user,
  });

  const isSubscribed = subscriptions?.some((s) => s.planId === params.id) || false;

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(token),
        },
        body: JSON.stringify({ planId: params.id }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to subscribe");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/plans", params.id] });
      setShowSubscribeModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      toast({ title: "Success!", description: "You now have full access to this plan" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to subscribe",
        variant: "destructive",
      });
    },
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSubscribe = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    if (user.role === "trainer") {
      toast({
        title: "Not available",
        description: "Trainers cannot subscribe to plans",
        variant: "destructive",
      });
      return;
    }
    setShowSubscribeModal(true);
  };

  if (planLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <Skeleton className="aspect-video rounded-lg" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="lg:col-span-2">
              <Skeleton className="h-80 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Plan not found</h1>
          <p className="text-muted-foreground mb-6">This plan may have been removed or doesn't exist</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Plans
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Plans
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
              {plan.imageUrl ? (
                <img
                  src={plan.imageUrl}
                  alt={plan.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                  <Calendar className="w-16 h-16 text-primary/50" />
                </div>
              )}
              
              {!isSubscribed && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center text-white">
                    <Lock className="w-12 h-12 mx-auto mb-3" />
                    <p className="font-medium">Subscribe to view full content</p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="secondary">
                  <Clock className="w-3 h-3 mr-1" />
                  {plan.duration} weeks
                </Badge>
                {isSubscribed && (
                  <Badge className="bg-green-500 text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Subscribed
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl font-bold mb-4" data-testid="text-plan-title">
                {plan.title}
              </h1>

              {isSubscribed ? (
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  <p className="text-muted-foreground whitespace-pre-wrap" data-testid="text-plan-description">
                    {plan.description}
                  </p>

                  <Separator className="my-8" />

                  <h2 className="text-xl font-semibold mb-4">What's Included</h2>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                      <span>Complete {plan.duration}-week workout program</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                      <span>Detailed exercise demonstrations</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                      <span>Progress tracking guidance</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                      <span>Nutrition recommendations</span>
                    </li>
                  </ul>
                </div>
              ) : (
                <div className="relative">
                  <p className="text-muted-foreground line-clamp-3">
                    {plan.description}
                  </p>
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-background to-transparent" />
                  
                  <div className="mt-6 p-6 bg-muted/50 rounded-lg border-2 border-dashed text-center">
                    <Lock className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                    <p className="font-medium mb-2">Full Plan Content Locked</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      Subscribe to access the complete workout plan, exercise guides, and more
                    </p>
                    <Button onClick={handleSubscribe} data-testid="button-subscribe-inline">
                      Unlock Full Access
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {plan.trainer && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">About the Trainer</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={plan.trainer.avatarUrl || undefined} />
                      <AvatarFallback className="text-xl">
                        {getInitials(plan.trainer.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Link href={`/trainer/${plan.trainer.id}`}>
                        <h3 className="font-semibold hover:text-primary transition-colors" data-testid="text-trainer-name">
                          {plan.trainer.name}
                        </h3>
                      </Link>
                      {plan.trainer.specialization && (
                        <Badge variant="outline" className="mt-1 mb-2">
                          {plan.trainer.specialization}
                        </Badge>
                      )}
                      <Link href={`/trainer/${plan.trainer.id}`}>
                        <Button variant="outline" size="sm" data-testid="button-view-trainer">
                          View Profile
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-2">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-1">Price</p>
                  <p className="text-4xl font-bold" data-testid="text-plan-price">
                    ${plan.price.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground">one-time payment</p>
                </div>

                <Separator className="my-6" />

                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{plan.duration} Week Program</p>
                      <p className="text-xs text-muted-foreground">Complete workout schedule</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Expert Trainer</p>
                      <p className="text-xs text-muted-foreground">Professional guidance</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Star className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Lifetime Access</p>
                      <p className="text-xs text-muted-foreground">No recurring fees</p>
                    </div>
                  </div>
                </div>

                {isSubscribed ? (
                  <div className="p-4 bg-green-500/10 rounded-lg text-center">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="font-medium text-green-600 dark:text-green-400">You have access!</p>
                    <p className="text-sm text-muted-foreground">Enjoy your training plan</p>
                  </div>
                ) : (
                  <Button
                    onClick={handleSubscribe}
                    className="w-full"
                    size="lg"
                    data-testid="button-subscribe"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Subscribe Now
                  </Button>
                )}

                <p className="text-xs text-center text-muted-foreground mt-4">
                  Secure payment simulation
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={showSubscribeModal} onOpenChange={setShowSubscribeModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Your Subscription</DialogTitle>
            <DialogDescription>
              You're about to subscribe to "{plan?.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{plan?.title}</p>
                    <p className="text-sm text-muted-foreground">{plan?.duration} week program</p>
                  </div>
                  <p className="text-2xl font-bold">${plan?.price.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground text-center">
                This is a simulated payment. No real charges will be made.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowSubscribeModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => subscribeMutation.mutate()}
                disabled={subscribeMutation.isPending}
                data-testid="button-confirm-subscribe"
              >
                {subscribeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Confirm Payment"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <Card className="p-8 text-center animate-in zoom-in-50 duration-300">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Subscription Successful!</h3>
            <p className="text-muted-foreground">You now have full access to this plan</p>
          </Card>
        </div>
      )}
    </div>
  );
}
