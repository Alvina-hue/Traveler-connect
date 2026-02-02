import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useMyReviews() {
  return useQuery({
    queryKey: [api.reviews.listMine.path],
    queryFn: async () => {
      const res = await fetch(api.reviews.listMine.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch my reviews");
      return res.json();
    },
  });
}
