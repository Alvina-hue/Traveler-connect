import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper to check auth
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Destinations
  app.get(api.destinations.list.path, async (req, res) => {
    const destinations = await storage.getDestinations();
    res.json(destinations);
  });

  app.get(api.destinations.get.path, async (req, res) => {
    const destination = await storage.getDestination(Number(req.params.id));
    if (!destination) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.json(destination);
  });

  app.post(api.destinations.create.path, async (req, res) => {
    try {
      const input = api.destinations.create.input.parse(req.body);
      const destination = await storage.createDestination(input);
      res.status(201).json(destination);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.getReviews(Number(req.params.id));
    res.json(reviews);
  });

  app.get(api.reviews.listMine.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id || (req.user as any).claims?.sub;
    const reviews = await storage.getUserReviews(userId);
    res.json(reviews);
  });

  app.post(api.reviews.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      const userId = (req.user as any).id || (req.user as any).claims?.sub; // Get Replit Auth User ID
      const review = await storage.createReview({ ...input, userId }); 
      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Bookings
  app.get(api.bookings.list.path, requireAuth, async (req, res) => {
    const userId = (req.user as any).id || (req.user as any).claims?.sub;
    const bookings = await storage.getBookings(userId); 
    res.json(bookings);
  });

  app.post(api.bookings.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      const userId = (req.user as any).id || (req.user as any).claims?.sub;

      const destination = await storage.getDestination(input.destinationId);
      if (!destination) {
        return res.status(404).json({ message: "Destination not found" });
      }

      const start = new Date(input.startDate);
      const end = new Date(input.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      const totalPrice = diffDays * destination.pricePerNight;

      const booking = await storage.createBooking({ 
        ...input, 
        userId,
        totalPrice 
      });
      res.status(201).json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getDestinations();
  if (existing.length === 0) {
    await storage.createDestination({
      name: "Paris, France",
      description: "The City of Light, featuring the Eiffel Tower and world-class cuisine.",
      location: "Paris, France",
      lat: 48.8566,
      lng: 2.3522,
      pricePerNight: 200,
      imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&q=80&w=2946&ixlib=rb-4.0.3",
    });
    await storage.createDestination({
      name: "Tokyo, Japan",
      description: "A bustling metropolis mixing ultramodern neon-lit skyscrapers with traditional temples.",
      location: "Tokyo, Japan",
      lat: 35.6762,
      lng: 139.6503,
      pricePerNight: 180,
      imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&q=80&w=2988&ixlib=rb-4.0.3",
    });
    await storage.createDestination({
      name: "Santorini, Greece",
      description: "Famous for its whitewashed houses and blue-domed churches.",
      location: "Santorini, Greece",
      lat: 36.3932,
      lng: 25.4615,
      pricePerNight: 300,
      imageUrl: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&q=80&w=2938&ixlib=rb-4.0.3",
    });
    await storage.createDestination({
      name: "New York City, USA",
      description: "The Big Apple, known for its skyline, Broadway, and diverse culture.",
      location: "New York, NY",
      lat: 40.7128,
      lng: -74.0060,
      pricePerNight: 250,
      imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4a0e62e6e9?auto=format&fit=crop&q=80&w=2940",
    });

    // Additional Destinations
    const additionalDestinations = [
      {
        name: "Rome, Italy",
        description: "The Eternal City, home to the Colosseum, Vatican City, and incredible pasta.",
        location: "Rome, Italy",
        lat: 41.9028,
        lng: 12.4964,
        pricePerNight: 150,
        imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=2940"
      },
      {
        name: "Bali, Indonesia",
        description: "A tropical paradise known for its forested volcanic mountains, rice paddies, and beaches.",
        location: "Ubud, Bali",
        lat: -8.5069,
        lng: 115.2625,
        pricePerNight: 120,
        imageUrl: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=2940"
      },
      {
        name: "London, UK",
        description: "A world-renowned historic city with iconic landmarks like Big Ben and the London Eye.",
        location: "London, UK",
        lat: 51.5074,
        lng: -0.1278,
        pricePerNight: 220,
        imageUrl: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&q=80&w=2940"
      },
      {
        name: "Swiss Alps, Switzerland",
        description: "Breathtaking mountain scenery, world-class skiing, and charming alpine villages.",
        location: "Zermatt, Switzerland",
        lat: 46.0207,
        lng: 7.7491,
        pricePerNight: 350,
        imageUrl: "https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&q=80&w=2940"
      }
    ];

    for (const d of additionalDestinations) {
      await storage.createDestination(d);
    }
  }
}
