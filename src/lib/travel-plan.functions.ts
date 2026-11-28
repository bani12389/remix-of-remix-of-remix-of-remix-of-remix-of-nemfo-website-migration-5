import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/** Returns a client travel plan only when its access code matches, so plans and prices never ship to browsers. */
export const openTravelPlan = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => z.object({ code: z.string().max(40) }).parse(data))
  .handler(async ({ data }) => {
    const { findTravelPlan } = await import("./travel-plan-access.server");
    const plan = findTravelPlan(data.code);
    if (!plan) await new Promise(r => setTimeout(r, 500));
    return { plan };
  });
