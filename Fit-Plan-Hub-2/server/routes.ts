import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { signupSchema, loginSchema, insertPlanSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.SESSION_SECRET || "fitplanhub-secret-key-dev";

interface JWTPayload {
  userId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
}

function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: `${role} access required` });
    }
    next();
  };
}

function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
      req.user = decoded;
    } catch {
      // Invalid token, proceed without user
    }
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = signupSchema.parse(req.body);

      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
        avatarUrl: null,
      });

      const token = jwt.sign(
        { userId: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      const { password, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Signup error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);

      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const validPassword = await bcrypt.compare(data.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { userId: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Trainers routes
  app.get("/api/trainers", async (req, res) => {
    try {
      const trainers = await storage.getTrainers();
      res.json(trainers);
    } catch (error) {
      console.error("Get trainers error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/trainers/:id", async (req, res) => {
    try {
      const trainer = await storage.getTrainer(req.params.id);
      if (!trainer) {
        return res.status(404).json({ message: "Trainer not found" });
      }
      res.json(trainer);
    } catch (error) {
      console.error("Get trainer error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Trainer stats
  app.get("/api/trainer/stats", authenticateToken, requireRole("trainer"), async (req, res) => {
    try {
      const trainerId = req.user!.userId;
      const plans = await storage.getPlansByTrainer(trainerId);
      const totalSubscribers = await storage.getSubscriberCountByTrainer(trainerId);
      const totalRevenue = await storage.getRevenueByTrainer(trainerId);

      res.json({
        totalPlans: plans.length,
        totalSubscribers,
        totalRevenue,
      });
    } catch (error) {
      console.error("Get trainer stats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Plans routes
  app.get("/api/plans", async (req, res) => {
    try {
      const plans = await storage.getPlans();
      res.json(plans);
    } catch (error) {
      console.error("Get plans error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/plans/trainer/:trainerId", async (req, res) => {
    try {
      const plans = await storage.getPlansByTrainer(req.params.trainerId);
      res.json(plans);
    } catch (error) {
      console.error("Get trainer plans error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/plans/:id", optionalAuth, async (req, res) => {
    try {
      const plan = await storage.getPlan(req.params.id);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      // Check if user has subscription to show full content
      let hasAccess = false;
      if (req.user) {
        const subscription = await storage.getSubscription(req.user.userId, plan.id);
        hasAccess = !!subscription;
      }

      res.json({ ...plan, hasAccess });
    } catch (error) {
      console.error("Get plan error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/plans", authenticateToken, requireRole("trainer"), async (req, res) => {
    try {
      const planSchema = z.object({
        title: z.string().min(3),
        description: z.string().min(10),
        price: z.number().min(0.01),
        duration: z.number().int().min(1),
        imageUrl: z.string().url().optional(),
      });

      const data = planSchema.parse(req.body);
      
      const plan = await storage.createPlan({
        ...data,
        trainerId: req.user!.userId,
        imageUrl: data.imageUrl || null,
      });

      res.status(201).json(plan);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Create plan error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/plans/:id", authenticateToken, requireRole("trainer"), async (req, res) => {
    try {
      const plan = await storage.getPlan(req.params.id);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      if (plan.trainerId !== req.user!.userId) {
        return res.status(403).json({ message: "You can only edit your own plans" });
      }

      const updateSchema = z.object({
        title: z.string().min(3).optional(),
        description: z.string().min(10).optional(),
        price: z.number().min(0.01).optional(),
        duration: z.number().int().min(1).optional(),
        imageUrl: z.string().url().optional().nullable(),
      });

      const data = updateSchema.parse(req.body);
      const updated = await storage.updatePlan(req.params.id, data);

      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Update plan error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/plans/:id", authenticateToken, requireRole("trainer"), async (req, res) => {
    try {
      const plan = await storage.getPlan(req.params.id);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      if (plan.trainerId !== req.user!.userId) {
        return res.status(403).json({ message: "You can only delete your own plans" });
      }

      await storage.deletePlan(req.params.id);
      res.json({ message: "Plan deleted successfully" });
    } catch (error) {
      console.error("Delete plan error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Subscriptions routes - allow without auth to check subscription state
  app.get("/api/subscriptions", optionalAuth, async (req, res) => {
    if (!req.user) {
      return res.json([]);
    }
    try {
      const subscriptions = await storage.getSubscriptions(req.user!.userId);
      res.json(subscriptions);
    } catch (error) {
      console.error("Get subscriptions error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/subscriptions", authenticateToken, requireRole("user"), async (req, res) => {
    try {
      const { planId } = req.body;
      
      if (!planId) {
        return res.status(400).json({ message: "Plan ID is required" });
      }

      const plan = await storage.getPlan(planId);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      const existing = await storage.getSubscription(req.user!.userId, planId);
      if (existing) {
        return res.status(400).json({ message: "Already subscribed to this plan" });
      }

      const subscription = await storage.createSubscription({
        userId: req.user!.userId,
        planId,
      });

      res.status(201).json(subscription);
    } catch (error) {
      console.error("Create subscription error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Follows routes - allow without auth
  app.get("/api/follows", optionalAuth, async (req, res) => {
    if (!req.user) {
      return res.json([]);
    }
    try {
      const follows = await storage.getFollows(req.user!.userId);
      res.json(follows);
    } catch (error) {
      console.error("Get follows error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/follows/:trainerId", authenticateToken, requireRole("user"), async (req, res) => {
    try {
      const trainerId = req.params.trainerId;
      
      const trainer = await storage.getTrainer(trainerId);
      if (!trainer) {
        return res.status(404).json({ message: "Trainer not found" });
      }

      const existing = await storage.getFollow(req.user!.userId, trainerId);
      if (existing) {
        return res.status(400).json({ message: "Already following this trainer" });
      }

      const follow = await storage.createFollow({
        userId: req.user!.userId,
        trainerId,
      });

      res.status(201).json(follow);
    } catch (error) {
      console.error("Create follow error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/follows/:trainerId", authenticateToken, requireRole("user"), async (req, res) => {
    try {
      const trainerId = req.params.trainerId;
      
      const deleted = await storage.deleteFollow(req.user!.userId, trainerId);
      if (!deleted) {
        return res.status(404).json({ message: "Follow not found" });
      }

      res.json({ message: "Unfollowed successfully" });
    } catch (error) {
      console.error("Delete follow error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Feed routes - allow without auth but return empty
  app.get("/api/feed/following", optionalAuth, async (req, res) => {
    if (!req.user) {
      return res.json([]);
    }
    try {
      const plans = await storage.getFeedPlans(req.user!.userId);
      res.json(plans);
    } catch (error) {
      console.error("Get feed error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
