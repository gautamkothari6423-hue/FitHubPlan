import { Link } from "wouter";
import { Clock, Lock, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { PlanWithTrainer } from "@shared/schema";

interface PlanCardProps {
  plan: PlanWithTrainer;
  isSubscribed?: boolean;
  showTrainer?: boolean;
}

export function PlanCard({ plan, isSubscribed = false, showTrainer = true }: PlanCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Link href={`/plan/${plan.id}`}>
      <Card 
        className="group relative overflow-hidden hover-elevate active-elevate-2 cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
        data-testid={`card-plan-${plan.id}`}
      >
        <div className="aspect-[3/4] relative">
          <div 
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            style={{
              backgroundImage: plan.imageUrl 
                ? `linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.1) 100%), url(${plan.imageUrl})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          
          {!plan.imageUrl && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
          )}

          <div className="absolute top-3 right-3 flex gap-2">
            <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
              <Clock className="w-3 h-3 mr-1" />
              {plan.duration} weeks
            </Badge>
          </div>

          {isSubscribed && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-green-500 text-white border-green-600">
                <CheckCircle className="w-3 h-3 mr-1" />
                Subscribed
              </Badge>
            </div>
          )}

          {!isSubscribed && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-black/50 backdrop-blur-sm rounded-full p-3">
                <Lock className="w-6 h-6 text-white" />
              </div>
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
            <h3 className="text-lg font-bold mb-1 line-clamp-2" data-testid={`text-plan-title-${plan.id}`}>
              {plan.title}
            </h3>
            
            {showTrainer && plan.trainer && (
              <div className="flex items-center gap-2 mb-3">
                <Avatar className="h-6 w-6 border border-white/30">
                  <AvatarImage src={plan.trainer.avatarUrl || undefined} />
                  <AvatarFallback className="text-xs bg-white/20">
                    {getInitials(plan.trainer.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-white/80">{plan.trainer.name}</span>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold" data-testid={`text-plan-price-${plan.id}`}>
                ${plan.price.toFixed(2)}
              </span>
              {plan.trainer?.specialization && (
                <Badge variant="outline" className="text-white border-white/30 text-xs">
                  {plan.trainer.specialization}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
