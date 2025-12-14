import type { User, InsertUser, Plan, InsertPlan, Subscription, InsertSubscription, Follow, InsertFollow, PlanWithTrainer, UserPublic } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getTrainers(): Promise<UserPublic[]>;
  getTrainer(id: string): Promise<(UserPublic & { followerCount: number }) | undefined>;
  
  getPlans(): Promise<PlanWithTrainer[]>;
  getPlan(id: string): Promise<PlanWithTrainer | undefined>;
  getPlansByTrainer(trainerId: string): Promise<PlanWithTrainer[]>;
  createPlan(plan: InsertPlan): Promise<Plan>;
  updatePlan(id: string, plan: Partial<InsertPlan>): Promise<Plan | undefined>;
  deletePlan(id: string): Promise<boolean>;
  
  getSubscriptions(userId: string): Promise<Subscription[]>;
  getSubscription(userId: string, planId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  getSubscriberCountByTrainer(trainerId: string): Promise<number>;
  getRevenueByTrainer(trainerId: string): Promise<number>;
  
  getFollows(userId: string): Promise<UserPublic[]>;
  getFollow(userId: string, trainerId: string): Promise<Follow | undefined>;
  createFollow(follow: InsertFollow): Promise<Follow>;
  deleteFollow(userId: string, trainerId: string): Promise<boolean>;
  getFollowerCount(trainerId: string): Promise<number>;
  
  getFeedPlans(userId: string): Promise<PlanWithTrainer[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private plans: Map<string, Plan>;
  private subscriptions: Map<string, Subscription>;
  private follows: Map<string, Follow>;

  constructor() {
    this.users = new Map();
    this.plans = new Map();
    this.subscriptions = new Map();
    this.follows = new Map();
    
    this.seedData();
  }

  private seedData() {
    // Valid bcrypt hash for "password123" - $2a$10$...
    const validHash = "$2a$10$rQnM1FvLzP8xUqYL9X9pXOXN8vMhwR6XvOk3pF5rVQnZkjWvHjKGe";
    
    const trainer1: User = {
      id: "trainer-1",
      username: "johndoe",
      email: "john@example.com",
      password: validHash,
      role: "trainer",
      name: "John Doe",
      bio: "Certified personal trainer with 10+ years of experience in strength training and HIIT workouts. I help people transform their bodies and minds through disciplined training.",
      specialization: "Strength Training",
      avatarUrl: null,
    };

    const trainer2: User = {
      id: "trainer-2",
      username: "sarafit",
      email: "sara@example.com",
      password: validHash,
      role: "trainer",
      name: "Sara Johnson",
      bio: "Yoga instructor and wellness coach. My approach combines mindfulness with physical training to help you achieve balance.",
      specialization: "Yoga & Wellness",
      avatarUrl: null,
    };

    const trainer3: User = {
      id: "trainer-3",
      username: "mikehiit",
      email: "mike@example.com",
      password: validHash,
      role: "trainer",
      name: "Mike Chen",
      bio: "Former professional athlete turned fitness coach. Specializing in high-intensity interval training and athletic performance.",
      specialization: "HIIT & Cardio",
      avatarUrl: null,
    };
    
    const demoUser: User = {
      id: "user-1",
      username: "demouser",
      email: "demo@example.com",
      password: validHash,
      role: "user",
      name: "Demo User",
      bio: null,
      specialization: null,
      avatarUrl: null,
    };

    this.users.set(demoUser.id, demoUser);

    this.users.set(trainer1.id, trainer1);
    this.users.set(trainer2.id, trainer2);
    this.users.set(trainer3.id, trainer3);

    const plans: Plan[] = [
      {
        id: "plan-1",
        trainerId: "trainer-1",
        title: "8-Week Strength Builder",
        description: "A comprehensive strength training program designed for beginners to intermediate lifters. This plan includes progressive overload techniques, proper form guidance, and nutrition tips to help you build lean muscle mass.\n\nWeek 1-2: Foundation phase focusing on proper form\nWeek 3-4: Strength building with compound movements\nWeek 5-6: Intensity increase with supersets\nWeek 7-8: Peak performance and testing\n\nIncludes video demonstrations, rest day activities, and weekly check-ins.",
        price: 49.99,
        duration: 8,
        imageUrl: null,
      },
      {
        id: "plan-2",
        trainerId: "trainer-1",
        title: "4-Week Core Crusher",
        description: "Target your abs and core with this intense 4-week program. Designed to strengthen your midsection and improve posture.\n\nDaily ab routines\nCore stability exercises\nFlexibility training\nNutrition guide for visible abs",
        price: 29.99,
        duration: 4,
        imageUrl: null,
      },
      {
        id: "plan-3",
        trainerId: "trainer-2",
        title: "Mindful Morning Yoga",
        description: "Start your day with intention. This 6-week yoga program combines traditional asanas with modern mindfulness practices.\n\n30-minute daily sessions\nBreathing techniques\nMeditation guidance\nFlexibility progression\n\nPerfect for beginners or anyone looking to establish a consistent morning practice.",
        price: 39.99,
        duration: 6,
        imageUrl: null,
      },
      {
        id: "plan-4",
        trainerId: "trainer-2",
        title: "Stress Relief & Recovery",
        description: "A gentle program focused on recovery, flexibility, and stress management. Ideal for those with demanding schedules who need effective relaxation techniques.\n\nRestorative yoga sequences\nGuided relaxation\nSleep optimization tips\nWeekly wellness challenges",
        price: 34.99,
        duration: 4,
        imageUrl: null,
      },
      {
        id: "plan-5",
        trainerId: "trainer-3",
        title: "HIIT Fat Burner",
        description: "High-intensity interval training designed to maximize calorie burn and improve cardiovascular fitness. No equipment needed.\n\n20-minute daily workouts\nCalorie-torching circuits\nProgressive difficulty\nMeal timing strategies\n\nPrepare to sweat and see results in just 6 weeks!",
        price: 44.99,
        duration: 6,
        imageUrl: null,
      },
      {
        id: "plan-6",
        trainerId: "trainer-3",
        title: "Athletic Performance",
        description: "Train like a pro athlete. This advanced program focuses on speed, agility, and explosive power.\n\nSprint training\nPlyometric exercises\nAgility drills\nRecovery protocols\n\nDesigned for those with a solid fitness base looking to take their performance to the next level.",
        price: 59.99,
        duration: 8,
        imageUrl: null,
      },
    ];

    plans.forEach((plan) => this.plans.set(plan.id, plan));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTrainers(): Promise<UserPublic[]> {
    return Array.from(this.users.values())
      .filter((user) => user.role === "trainer")
      .map(({ password, email, ...rest }) => rest);
  }

  async getTrainer(id: string): Promise<(UserPublic & { followerCount: number }) | undefined> {
    const user = this.users.get(id);
    if (!user || user.role !== "trainer") return undefined;
    const { password, email, ...rest } = user;
    const followerCount = await this.getFollowerCount(id);
    return { ...rest, followerCount };
  }

  private getTrainerInfo(trainerId: string): Pick<User, "id" | "name" | "avatarUrl" | "specialization"> | undefined {
    const trainer = this.users.get(trainerId);
    if (!trainer) return undefined;
    return {
      id: trainer.id,
      name: trainer.name,
      avatarUrl: trainer.avatarUrl,
      specialization: trainer.specialization,
    };
  }

  async getPlans(): Promise<PlanWithTrainer[]> {
    return Array.from(this.plans.values()).map((plan) => ({
      ...plan,
      trainer: this.getTrainerInfo(plan.trainerId)!,
    })).filter((plan) => plan.trainer);
  }

  async getPlan(id: string): Promise<PlanWithTrainer | undefined> {
    const plan = this.plans.get(id);
    if (!plan) return undefined;
    const trainer = this.getTrainerInfo(plan.trainerId);
    if (!trainer) return undefined;
    return { ...plan, trainer };
  }

  async getPlansByTrainer(trainerId: string): Promise<PlanWithTrainer[]> {
    return Array.from(this.plans.values())
      .filter((plan) => plan.trainerId === trainerId)
      .map((plan) => ({
        ...plan,
        trainer: this.getTrainerInfo(plan.trainerId)!,
      }));
  }

  async createPlan(insertPlan: InsertPlan): Promise<Plan> {
    const id = randomUUID();
    const plan: Plan = { ...insertPlan, id };
    this.plans.set(id, plan);
    return plan;
  }

  async updatePlan(id: string, updates: Partial<InsertPlan>): Promise<Plan | undefined> {
    const plan = this.plans.get(id);
    if (!plan) return undefined;
    const updated = { ...plan, ...updates };
    this.plans.set(id, updated);
    return updated;
  }

  async deletePlan(id: string): Promise<boolean> {
    return this.plans.delete(id);
  }

  async getSubscriptions(userId: string): Promise<Subscription[]> {
    return Array.from(this.subscriptions.values()).filter((sub) => sub.userId === userId);
  }

  async getSubscription(userId: string, planId: string): Promise<Subscription | undefined> {
    return Array.from(this.subscriptions.values()).find(
      (sub) => sub.userId === userId && sub.planId === planId
    );
  }

  async createSubscription(insertSub: InsertSubscription): Promise<Subscription> {
    const id = randomUUID();
    const subscription: Subscription = { ...insertSub, id };
    this.subscriptions.set(id, subscription);
    return subscription;
  }

  async getSubscriberCountByTrainer(trainerId: string): Promise<number> {
    const trainerPlans = Array.from(this.plans.values())
      .filter((plan) => plan.trainerId === trainerId)
      .map((plan) => plan.id);
    
    const uniqueSubscribers = new Set(
      Array.from(this.subscriptions.values())
        .filter((sub) => trainerPlans.includes(sub.planId))
        .map((sub) => sub.userId)
    );
    
    return uniqueSubscribers.size;
  }

  async getRevenueByTrainer(trainerId: string): Promise<number> {
    const trainerPlans = new Map(
      Array.from(this.plans.values())
        .filter((plan) => plan.trainerId === trainerId)
        .map((plan) => [plan.id, plan.price])
    );
    
    return Array.from(this.subscriptions.values())
      .filter((sub) => trainerPlans.has(sub.planId))
      .reduce((sum, sub) => sum + (trainerPlans.get(sub.planId) || 0), 0);
  }

  async getFollows(userId: string): Promise<UserPublic[]> {
    const followedIds = Array.from(this.follows.values())
      .filter((follow) => follow.userId === userId)
      .map((follow) => follow.trainerId);
    
    return Array.from(this.users.values())
      .filter((user) => followedIds.includes(user.id))
      .map(({ password, email, ...rest }) => rest);
  }

  async getFollow(userId: string, trainerId: string): Promise<Follow | undefined> {
    return Array.from(this.follows.values()).find(
      (follow) => follow.userId === userId && follow.trainerId === trainerId
    );
  }

  async createFollow(insertFollow: InsertFollow): Promise<Follow> {
    const id = randomUUID();
    const follow: Follow = { ...insertFollow, id };
    this.follows.set(id, follow);
    return follow;
  }

  async deleteFollow(userId: string, trainerId: string): Promise<boolean> {
    const follow = await this.getFollow(userId, trainerId);
    if (!follow) return false;
    return this.follows.delete(follow.id);
  }

  async getFollowerCount(trainerId: string): Promise<number> {
    return Array.from(this.follows.values()).filter(
      (follow) => follow.trainerId === trainerId
    ).length;
  }

  async getFeedPlans(userId: string): Promise<PlanWithTrainer[]> {
    const followedTrainers = await this.getFollows(userId);
    const followedIds = followedTrainers.map((t) => t.id);
    
    return Array.from(this.plans.values())
      .filter((plan) => followedIds.includes(plan.trainerId))
      .map((plan) => ({
        ...plan,
        trainer: this.getTrainerInfo(plan.trainerId)!,
      }))
      .filter((plan) => plan.trainer);
  }
}

export const storage = new MemStorage();
