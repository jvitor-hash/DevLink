import { createCrudSchemas, idSchema, timestampsSchema } from "./helper";
import { z } from "zod";

// HTML date inputs submit YYYY-MM-DD. Store that date as midday UTC so it
// remains the same calendar day when clients render it in local time zones.
const offerDeadlineSchema = z.preprocess(
  (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T12:00:00.000Z`
    : value,
  z.union([z.date(), z.string().datetime()]).nullable().optional(),
);

export const MessageSchema = z.object({
  id: idSchema,
  conversationId: idSchema,
  userId: idSchema.optional(),
  content: z.string().trim().min(1),
  isRead: z.boolean().default(false),
  readAt: z.union([z.date(), z.string().datetime()]).nullable().optional(),
  recipientId: idSchema.optional(),
  projectId: idSchema.optional(),
  messageType: z.enum(["MESSAGE", "OFFER"]).default("MESSAGE"),
  offerStatus: z.enum(["PENDING", "REFUSED", "ACCEPTED"]).nullable().optional(),
  offerMoney: z.union([z.number().nonnegative(), z.string()]).nullable().optional(),
  offerDeadline: offerDeadlineSchema,
}).merge(timestampsSchema);

const MessageDTOs = createCrudSchemas(MessageSchema, [
  "id",
  "createdAt",
  "updatedAt",
  "readAt",
]);

export const MessageCreateSchema = MessageDTOs.create;
export const MessageUpdateSchema = MessageDTOs.update;

export type MessageDTO = z.infer<typeof MessageSchema>;
export type MessageCreate = z.infer<typeof MessageCreateSchema>;
export type MessageUpdate = z.infer<typeof MessageUpdateSchema>;
