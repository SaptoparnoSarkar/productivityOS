import z from "zod";

export const dayQuerySchema = z.object({
  date: z.iso.date()
});

export const monthQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)
});
