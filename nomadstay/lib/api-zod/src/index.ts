import { z } from "zod";

export const GetRoomParams = z.object({ id: z.coerce.number().int().positive() });

export const CreateBookingBody = z.object({
  roomId: z.number().int().positive(),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(6),
  checkIn: z.string(),
  checkOut: z.string(),
});

export const CreateFoodOrderBody = z.object({
  roomNumber: z.string().min(1),
  guestName: z.string().min(2),
  notes: z.string().optional(),
  items: z.array(z.object({
    menuItemId: z.number().int().positive(),
    quantity: z.number().int().positive(),
  })),
});

export const HealthCheckResponse = z.object({ status: z.string() });

export const CreateOpenaiConversationBody = z.object({ title: z.string().min(1) });
export const GetOpenaiConversationParams = z.object({ id: z.coerce.number().int().positive() });
export const DeleteOpenaiConversationParams = z.object({ id: z.coerce.number().int().positive() });
export const ListOpenaiMessagesParams = z.object({ id: z.coerce.number().int().positive() });
export const SendOpenaiMessageParams = z.object({ id: z.coerce.number().int().positive() });
export const SendOpenaiMessageBody = z.object({ content: z.string().min(1) });
