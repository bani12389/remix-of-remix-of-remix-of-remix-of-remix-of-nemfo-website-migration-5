import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Returns a client travel plan only when its access code matches, so plans and prices never ship to browsers. */
export const openTravelPlan = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => z.object({ code: z.string().max(40) }).parse(data))
  .handler(async ({ data }) => {
    const { findTravelPlan } = await import("./travel-plan-access.server");
    const plan = findTravelPlan(data.code);
    if (!plan) await new Promise(r => setTimeout(r, 500));
    return { plan };
  });

/** Team calculator data: client plans with costs, only for signed-in active team members. */
export const listTeamTravelPlans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("team_members").select("active").eq("user_id", context.userId).maybeSingle();
    if (error || !data?.active) throw new Error("Forbidden: bukan anggota tim aktif");
    const { listTravelPlans } = await import("./travel-plan-access.server");
    return { plans: listTravelPlans() };
  });
