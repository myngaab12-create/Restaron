import { Router } from "express";
import { db } from "@workspace/db";
import { foodMenuTable, foodOrdersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const CreateFoodOrderBody = z.object({
  roomNumber: z.string().min(1),
  guestName: z.string().min(2),
  guestEmail: z.string().email().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({ menuItemId: z.number().int().positive(), quantity: z.number().int().positive() })),
});

router.get("/food/menu", async (req, res) => {
  const items = await db.select().from(foodMenuTable).orderBy(foodMenuTable.category, foodMenuTable.id);
  res.json(items.map((item) => ({ ...item, price: Number(item.price) })));
});

router.post("/food/orders", async (req, res) => {
  const parsed = CreateFoodOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid order data" }); return; }
  const { roomNumber, guestName, guestEmail, items, notes } = parsed.data;
  const menuItems = await db.select().from(foodMenuTable);
  const menuMap = new Map(menuItems.map((m) => [m.id, m]));
  const orderItems = items.map((item) => {
    const menuItem = menuMap.get(item.menuItemId);
    return { menuItemId: item.menuItemId, quantity: item.quantity, name: menuItem?.name ?? "Unknown", price: Number(menuItem?.price ?? 0) };
  });
  const totalPrice = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2);
  const orderInsert = await db.insert(foodOrdersTable).values({ roomNumber, guestName, guestEmail: guestEmail ?? null, items: orderItems, totalPrice, status: "received", estimatedTime: 30, notes: notes ?? null });
  const orderId = Number((orderInsert as any)[0].insertId);
  const [order] = await db.select().from(foodOrdersTable).where(eq(foodOrdersTable.id, orderId)).limit(1);
  res.status(201).json({ ...order, totalPrice: Number(order.totalPrice), createdAt: order.createdAt.toISOString() });
});

export default router;