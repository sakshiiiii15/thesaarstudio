import React from "react";
import Link from "next/link";
import { ShoppingBag, Image as ImageIcon, FolderKanban, Users, ArrowRight } from "lucide-react";
import { auth } from "../../../../lib/auth";
import prisma from "../../../../lib/prisma";
import { formatINR } from "../../../../lib/artwork-utils";

export default async function DashboardPage() {
  const session = await auth();

  let orderCount = 0;
  let pendingOrders = 0;
  let totalRevenue = 0;
  let artworkCount = 0;
  let collectionCount = 0;
  let collectorCount = 0;
  let vipCount = 0;
  let recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    status: string;
    totalAmount: number;
    createdAt: Date;
  }[] = [];

  if (process.env.DATABASE_URL?.trim()) {
    try {
      const [orders, products, categories, users, vips] = await Promise.all([
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        }),
        prisma.product.count(),
        prisma.category.count(),
        prisma.user.count(),
        prisma.vipSubscriber.count(),
      ]);

      orderCount = orders.length;
      pendingOrders = orders.filter((o) => o.status === "ORDER_CONFIRMED").length;
      totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      recentOrders = orders.slice(0, 5);
      artworkCount = products;
      collectionCount = categories;
      collectorCount = users;
      vipCount = vips;
    } catch {
      // keep safe zero defaults
    }
  }

  return (
    <div className="space-y-8 text-left">
      {/* Studio Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E0D6]">
        <div>
          <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1">
            Studio Overview
          </span>
          <h1 className="font-cormorant font-normal text-4xl sm:text-5xl text-[#141413]">
            Welcome back, {session?.user?.name?.split(" ")[0] || "Sakshi"}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
            Manage your incoming INR artwork orders, paintings, collections, and collectors.
          </p>
        </div>

        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-2 self-start sm:self-auto px-6 py-2.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors shadow-xs"
        >
          <span>Manage Orders ({orderCount})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Studio Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          href="/dashboard/orders"
          className="group bg-white border border-[#E6E0D6] rounded-xl p-5 hover:border-[#9E6240]/60 transition-colors"
        >
          <div className="flex items-center justify-between text-[#786F64] mb-3">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Studio Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#9E6240]" />
          </div>
          <p className="font-cormorant font-semibold text-4xl text-[#141413]">{orderCount}</p>
          <p className="text-xs text-[#6B6256] mt-1">
            {pendingOrders} awaiting UPI / payment check
          </p>
        </Link>

        <div className="bg-white border border-[#E6E0D6] rounded-xl p-5">
          <div className="flex items-center justify-between text-[#786F64] mb-3">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Order Volume (INR)</span>
            <span className="text-xs font-semibold text-[#9E6240]">₹</span>
          </div>
          <p className="font-cormorant font-semibold text-4xl text-[#141413]">{formatINR(totalRevenue)}</p>
          <p className="text-xs text-[#6B6256] mt-1">Across confirmed studio orders</p>
        </div>

        <Link
          href="/dashboard/products"
          className="group bg-white border border-[#E6E0D6] rounded-xl p-5 hover:border-[#9E6240]/60 transition-colors"
        >
          <div className="flex items-center justify-between text-[#786F64] mb-3">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Catalog Works</span>
            <ImageIcon className="w-4 h-4 text-[#9E6240]" />
          </div>
          <p className="font-cormorant font-semibold text-4xl text-[#141413]">{artworkCount}</p>
          <p className="text-xs text-[#6B6256] mt-1">Across {collectionCount} curated collections</p>
        </Link>

        <Link
          href="/dashboard/users"
          className="group bg-white border border-[#E6E0D6] rounded-xl p-5 hover:border-[#9E6240]/60 transition-colors"
        >
          <div className="flex items-center justify-between text-[#786F64] mb-3">
            <span className="text-[11px] uppercase tracking-wider font-semibold">Collectors &amp; VIP</span>
            <Users className="w-4 h-4 text-[#9E6240]" />
          </div>
          <p className="font-cormorant font-semibold text-4xl text-[#141413]">{collectorCount}</p>
          <p className="text-xs text-[#6B6256] mt-1">{vipCount} Handmade Gifts VIP signups</p>
        </Link>
      </div>

      {/* Recent Orders + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E6E0D6] rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#EAE3D8]">
            <h2 className="font-cormorant font-semibold text-2xl text-[#141413]">Recent Studio Orders</h2>
            <Link href="/dashboard/orders" className="text-xs font-medium text-[#9E6240] hover:underline">
              View All Orders →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#6B6256] py-6 text-center">
              No orders recorded yet. New buyer reservations appear here immediately.
            </p>
          ) : (
            <div className="divide-y divide-[#F0EAE0]">
              {recentOrders.map((order) => (
                <div key={order.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#141413]">
                      #{order.orderNumber} — {order.customerName}
                    </p>
                    <p className="text-xs text-[#786F64]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-full bg-[#EFE5DC] text-[#7E4D32] text-[11px] font-medium">
                      {order.status.replace("_", " ")}
                    </span>
                    <span className="font-semibold text-sm text-[#141413]">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E6E0D6] rounded-xl p-6 space-y-3">
          <h2 className="font-cormorant font-semibold text-2xl text-[#141413] mb-2">Quick Studio Actions</h2>
          <Link
            href="/dashboard/orders"
            className="flex items-center justify-between p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3D8] hover:border-[#9E6240] transition-colors text-sm font-medium text-[#141413]"
          >
            <span className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[#9E6240]" />
              Review &amp; Confirm Orders
            </span>
            <span>→</span>
          </Link>
          <Link
            href="/dashboard/products"
            className="flex items-center justify-between p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3D8] hover:border-[#9E6240] transition-colors text-sm font-medium text-[#141413]"
          >
            <span className="flex items-center gap-2.5">
              <ImageIcon className="w-4 h-4 text-[#9E6240]" />
              Upload or Edit Artworks
            </span>
            <span>→</span>
          </Link>
          <Link
            href="/dashboard/categories"
            className="flex items-center justify-between p-3 rounded-lg bg-[#FAF8F5] border border-[#EAE3D8] hover:border-[#9E6240] transition-colors text-sm font-medium text-[#141413]"
          >
            <span className="flex items-center gap-2.5">
              <FolderKanban className="w-4 h-4 text-[#9E6240]" />
              Manage Collections
            </span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
