import { fetchApi } from "./client";
import { z } from "zod";

const CreatorStatusSchema = z.object({
  creator: z.object({
    id: z.string(),
    userId: z.string(),
    status: z.enum(["pending", "verified", "rejected", "suspended"]),
    bio: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }).nullable(),
});

const CreatorEarningsSchema = z.object({
  totalEarningsPaise: z.number().optional(),
  pendingBalancePaise: z.number().optional(),
  recentEarnings: z.array(z.object({
    materialTitle: z.string().optional(),
    amountPaise: z.number(),
    date: z.string()
  })).optional(),
  withdrawals: z.array(z.object({
    status: z.string(),
    amountPaise: z.number(),
    createdAt: z.string()
  })).optional(),
  recentSales: z.array(z.object({
    id: z.string(),
    user: z.object({ name: z.string().nullable() }),
    material: z.object({ title: z.string() }),
    amountPaise: z.number(),
    createdAt: z.string()
  })).optional()
}).catchall(z.unknown());

export const creatorApi = {
  apply: async (payload: { bio: string }) => {
    return fetchApi("/api/creator/apply", z.unknown(), {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getStatus: async () => {
    return fetchApi("/api/creator/apply", CreatorStatusSchema, {
      method: "GET",
    });
  },

  getEarnings: async () => {
    return fetchApi("/api/creator/earnings", CreatorEarningsSchema, {
      method: "GET",
    });
  },

  requestWithdrawal: async (amountPaise: number) => {
    return fetchApi("/api/creator/withdrawals", z.unknown(), {
      method: "POST",
      body: JSON.stringify({ amountPaise }),
    });
  },
};
