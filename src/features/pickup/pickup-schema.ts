import { z } from "zod";

export const wasteStepSchema = z.array(
  z.object({
    categoryId: z.string().min(1),
    description: z.string().trim().max(1000).optional(),
    estimatedWeight: z.number()
      .finite()
      .min(0.1, "Minimum weight is 0.1 kg")
      .max(1000, "Maximum weight is 1000 kg per category"),
  })
).min(1, "Select at least one waste category")
 .refine(
   items => new Set(items.map(item => item.categoryId)).size === items.length,
   "Duplicate categories are not allowed"
 );

export const locationStepSchema = z.object({
  areaId: z.string().min(1, "Select a service area"),
  address: z.string().trim()
    .min(10, "Enter a complete pickup address")
    .max(500),
});

export const scheduleStepSchema = z.object({
  preferredDate: z.string().min(1, "Select a pickup date"),
  preferredTime: z.enum([
    "09:00-12:00",
    "12:00-15:00",
    "15:00-18:00"
  ]),
});

export const pickupSchema = z.object({
  items: wasteStepSchema,
  areaId: locationStepSchema.shape.areaId,
  address: locationStepSchema.shape.address,
  preferredDate: scheduleStepSchema.shape.preferredDate,
  preferredTime: scheduleStepSchema.shape.preferredTime,
  description: z.string().max(1000),
});

