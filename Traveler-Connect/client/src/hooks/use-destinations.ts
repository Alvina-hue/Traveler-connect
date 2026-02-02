import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertDestination, InsertReview } from "@shared/schema";
import { z } from "zod";

// --- Destinations ---

export function useDestinations() {
  return useQuery({
    queryKey: [api.destinations.list.path],
    queryFn: async () => {
      const res = await fetch(api.destinations.list.path);
      if (!res.ok) throw new Error("Failed to fetch destinations");
      const data = await res.json();
      return api.destinations.list.responses[200].parse(data);
    },
  });
}

export function useDestination(id: number) {
  return useQuery({
    queryKey: [api.destinations.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.destinations.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch destination");
      const data = await res.json();
      return api.destinations.get.responses[200].parse(data);
    },
    enabled: !!id,
  });
}

export function useCreateDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (destination: InsertDestination) => {
      const validated = api.destinations.create.input.parse(destination);
      const res = await fetch(api.destinations.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to create destination");
      return api.destinations.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.destinations.list.path] });
    },
  });
}

// --- Reviews ---

export function useReviews(destinationId: number) {
  return useQuery({
    queryKey: ["reviews", destinationId],
    queryFn: async () => {
      const url = buildUrl(api.reviews.list.path, { id: destinationId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      const data = await res.json();
      return api.reviews.list.responses[200].parse(data);
    },
    enabled: !!destinationId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ destinationId, ...data }: Omit<InsertReview, 'userId'>) => {
      const validated = api.reviews.create.input.parse({ destinationId, ...data });
      const res = await fetch(api.reviews.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include", // Important for auth
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to post review");
      }
      return api.reviews.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.destinationId] });
    },
  });
}
