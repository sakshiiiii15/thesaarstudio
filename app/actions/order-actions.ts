"use server";

import { z } from "zod";
import { auth } from "../../lib/auth";
import prisma from "../../lib/prisma";
import { sendOrderConfirmationEmails } from "../../lib/email";
import { profileSchema } from "../../lib/schemas/authSchema";

export type CollectorProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  isAdmin: boolean;
};

export type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  emailSent: boolean;
  createdAt: string;
  items: {
    id: string;
    productId: string | null;
    productName: string;
    productImage: string | null;
    mediumSummary: string | null;
    price: number;
    quantity: number;
  }[];
};

const orderInputSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  customerEmail: z.string().trim().email("Enter a valid email address"),
  customerPhone: z.string().trim().min(7, "Phone or WhatsApp number is required").max(20),
  shippingAddress: z.string().trim().min(5, "Delivery address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().min(4, "PIN / Postal code is required").max(12),
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        productName: z.string().min(1),
        productImage: z.string().optional(),
        mediumSummary: z.string().optional(),
        price: z.number().nonnegative(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Select at least one artwork to place an order"),
});

export async function getCollectorProfile(): Promise<CollectorProfile | null> {
  if (!process.env.DATABASE_URL?.trim()) return null;

  try {
    const session = await auth();
    if (!session?.user?.id) return null;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        addressLine: true,
        city: true,
        state: true,
        pincode: true,
        isAdmin: true,
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      addressLine: user.addressLine || "",
      city: user.city || "",
      state: user.state || "",
      pincode: user.pincode || "",
      isAdmin: user.isAdmin,
    };
  } catch {
    return null;
  }
}

export async function updateCollectorProfile(input: z.infer<typeof profileSchema>) {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      success: false,
      message: "Database not connected yet. Add Supabase DATABASE_URL in .env to save profile changes.",
    };
  }

  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, message: "Please sign in first." };
    }

    const validated = profileSchema.parse(input);

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: validated.name,
        phone: validated.phone,
        addressLine: validated.addressLine,
        city: validated.city,
        state: validated.state,
        pincode: validated.pincode,
      },
    });

    return { success: true, message: "Your collector profile has been saved." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Could not update profile.",
    };
  }
}

export async function placeEmailOrder(rawInput: z.infer<typeof orderInputSchema>): Promise<{
  success: boolean;
  message: string;
  order?: OrderSummary;
  emailSent?: boolean;
  emailNote?: string;
}> {
  if (!process.env.DATABASE_URL?.trim()) {
    return {
      success: false,
      message:
        "Supabase DATABASE_URL is not configured in .env yet. Connect your free Supabase project so orders can be saved and confirmed.",
    };
  }

  try {
    const validated = orderInputSchema.parse(rawInput);

    let userId: string | null = null;
    try {
      const session = await auth();
      userId = session?.user?.id || null;
    } catch {
      userId = null;
    }

    // Verify referenced productIds exist in DB (curated fallback IDs like "art-1" stay null FK safely)
    const candidateProductIds = validated.items
      .map((i) => i.productId)
      .filter((id): id is string => Boolean(id));
    const dbProducts = candidateProductIds.length
      ? await prisma.product.findMany({
          where: { id: { in: candidateProductIds } },
          select: { id: true },
        })
      : [];
    const validProductIdSet = new Set(dbProducts.map((p) => p.id));

    const totalAmount = validated.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderNumber = `TSS-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        status: "ORDER_CONFIRMED",
        totalAmount,
        customerName: validated.customerName,
        customerEmail: validated.customerEmail.toLowerCase(),
        customerPhone: validated.customerPhone,
        shippingAddress: validated.shippingAddress,
        city: validated.city,
        state: validated.state,
        pincode: validated.pincode,
        notes: validated.notes || null,
        items: {
          create: validated.items.map((item) => ({
            productId: item.productId && validProductIdSet.has(item.productId) ? item.productId : null,
            productName: item.productName,
            productImage: item.productImage || null,
            mediumSummary: item.mediumSummary || null,
            price: item.price,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    // Save address onto signed-in collector's profile if missing
    if (userId) {
      await prisma.user
        .update({
          where: { id: userId },
          data: {
            name: validated.customerName,
            phone: validated.customerPhone,
            addressLine: validated.shippingAddress,
            city: validated.city,
            state: validated.state,
            pincode: validated.pincode,
          },
        })
        .catch(() => {});
    }

    const emailResult = await sendOrderConfirmationEmails({
      orderNumber: createdOrder.orderNumber,
      customerName: createdOrder.customerName,
      customerEmail: createdOrder.customerEmail,
      customerPhone: createdOrder.customerPhone,
      shippingAddress: createdOrder.shippingAddress,
      city: createdOrder.city,
      state: createdOrder.state,
      pincode: createdOrder.pincode,
      notes: createdOrder.notes,
      totalAmount: createdOrder.totalAmount,
      items: createdOrder.items.map((item) => ({
        productName: item.productName,
        mediumSummary: item.mediumSummary,
        price: item.price,
        quantity: item.quantity,
      })),
    });

    if (emailResult.sent) {
      await prisma.order.update({
        where: { id: createdOrder.id },
        data: { emailSent: true },
      });
    }

    return {
      success: true,
      message: "Your order has been confirmed.",
      emailSent: emailResult.sent,
      emailNote: emailResult.reason,
      order: {
        id: createdOrder.id,
        orderNumber: createdOrder.orderNumber,
        status: createdOrder.status,
        totalAmount: createdOrder.totalAmount,
        customerName: createdOrder.customerName,
        customerEmail: createdOrder.customerEmail,
        customerPhone: createdOrder.customerPhone,
        shippingAddress: createdOrder.shippingAddress,
        city: createdOrder.city,
        state: createdOrder.state,
        pincode: createdOrder.pincode,
        notes: createdOrder.notes,
        emailSent: emailResult.sent,
        createdAt: createdOrder.createdAt.toISOString(),
        items: createdOrder.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          productImage: item.productImage,
          mediumSummary: item.mediumSummary,
          price: item.price,
          quantity: item.quantity,
        })),
      },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Could not place order. Please review your details.",
    };
  }
}

export async function getMyOrders(): Promise<OrderSummary[]> {
  if (!process.env.DATABASE_URL?.trim()) return [];

  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) return [];

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          ...(session.user.id ? [{ userId: session.user.id }] : []),
          ...(session.user.email ? [{ customerEmail: session.user.email.toLowerCase() }] : []),
        ],
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      status: o.status,
      totalAmount: o.totalAmount,
      customerName: o.customerName,
      customerEmail: o.customerEmail,
      customerPhone: o.customerPhone,
      shippingAddress: o.shippingAddress,
      city: o.city,
      state: o.state,
      pincode: o.pincode,
      notes: o.notes,
      emailSent: o.emailSent,
      createdAt: o.createdAt.toISOString(),
      items: o.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        productImage: i.productImage,
        mediumSummary: i.mediumSummary,
        price: i.price,
        quantity: i.quantity,
      })),
    }));
  } catch {
    return [];
  }
}

export async function getAllOrdersForAdmin(): Promise<OrderSummary[]> {
  if (!process.env.DATABASE_URL?.trim()) return [];

  const session = await auth();
  if (!session?.user?.id) return [];

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!user?.isAdmin) return [];

  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    totalAmount: o.totalAmount,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    shippingAddress: o.shippingAddress,
    city: o.city,
    state: o.state,
    pincode: o.pincode,
    notes: o.notes,
    emailSent: o.emailSent,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      productName: i.productName,
      productImage: i.productImage,
      mediumSummary: i.mediumSummary,
      price: i.price,
      quantity: i.quantity,
    })),
  }));
}

export async function updateAdminOrderStatus(orderId: string, status: string) {
  if (!process.env.DATABASE_URL?.trim()) {
    return { success: false, message: "Database not connected." };
  }

  const session = await auth();
  if (!session?.user?.id) return { success: false, message: "Unauthorized" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!user?.isAdmin) return { success: false, message: "Forbidden" };

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  return { success: true };
}

export async function saveVipSubscriber(name: string, contact: string): Promise<{
  success: boolean;
  savedToDb: boolean;
}> {
  if (!process.env.DATABASE_URL?.trim()) {
    return { success: true, savedToDb: false };
  }

  try {
    await prisma.vipSubscriber.upsert({
      where: { contact: contact.trim() },
      update: { name: name.trim() || null },
      create: {
        name: name.trim() || null,
        contact: contact.trim(),
      },
    });
    return { success: true, savedToDb: true };
  } catch {
    return { success: true, savedToDb: false };
  }
}

export type VipEntry = {
  id: string;
  name: string | null;
  contact: string;
  createdAt: string;
};

export async function getVipSubscribersForAdmin(): Promise<VipEntry[]> {
  if (!process.env.DATABASE_URL?.trim()) return [];

  const session = await auth();
  if (!session?.user?.id) return [];

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!user?.isAdmin) return [];

  const rows = await prisma.vipSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    contact: r.contact,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function deleteVipSubscriber(id: string) {
  if (!process.env.DATABASE_URL?.trim()) {
    return { success: false };
  }

  const session = await auth();
  if (!session?.user?.id) return { success: false };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  });
  if (!user?.isAdmin) return { success: false };

  await prisma.vipSubscriber.delete({ where: { id } }).catch(() => {});
  return { success: true };
}
