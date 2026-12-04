"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import {
  getAllOrdersForAdmin,
  OrderSummary,
  updateAdminOrderStatus,
} from "../../../../../app/actions/order-actions";
import { formatINR } from "../../../../../lib/artwork-utils";
import { useToast } from "../../../../../hooks/use-toast";

const ORDER_STATUSES = [
  {
    value: "ORDER_CONFIRMED",
    label: "Order Confirmed",
    badge: "bg-[#EFE5DC] text-[#7E4D32] border-[#DEC9B8]",
  },
  {
    value: "PAYMENT_RECEIVED",
    label: "Payment Confirmed",
    badge: "bg-[#E7EFE8] text-[#285E34] border-[#C5DEC8]",
  },
  {
    value: "SHIPPED",
    label: "Dispatched",
    badge: "bg-[#E6ECF5] text-[#25446E] border-[#C4D3EA]",
  },
  {
    value: "DELIVERED",
    label: "Delivered",
    badge: "bg-[#EFE9DF] text-[#141413] border-[#DDD5C7]",
  },
];

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getAllOrdersForAdmin();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    const res = await updateAdminOrderStatus(orderId, status);
    if (res.success) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      toast({ title: "Order status updated" });
    } else {
      toast({ variant: "destructive", title: "Update failed", description: res.message });
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div className="space-y-6 text-left">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E0D6]">
        <div>
          <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1">
            Collector Reservations
          </span>
          <h1 className="font-cormorant font-normal text-4xl text-[#141413]">Studio Orders</h1>
          <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
            Review collector shipping details, reply via WhatsApp with UPI info, and update dispatch status.
          </p>
        </div>

        {/* Minimal Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === "ALL"
                ? "bg-[#141413] text-[#FAF8F5] border-[#141413]"
                : "bg-white text-[#5A5248] border-[#DDD5C7] hover:border-[#141413]"
            }`}
          >
            All ({orders.length})
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                statusFilter === s.value
                  ? "bg-[#9E6240] text-[#FAF8F5] border-[#9E6240]"
                  : "bg-white text-[#5A5248] border-[#DDD5C7] hover:border-[#9E6240]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-[#EFE9DF] animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white border border-dashed border-[#DDD5C7] rounded-xl p-12 text-center">
          <p className="font-cormorant italic text-2xl text-[#5A5248] mb-1">No orders in this view</p>
          <p className="text-xs sm:text-sm text-[#786F64]">
            When buyers place an order on your gallery, full details appear right here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const statusMeta = ORDER_STATUSES.find((s) => s.value === order.status) || ORDER_STATUSES[0];
            const cleanPhone = order.customerPhone.replace(/[^\d+]/g, "");
            const whatsappReplyUrl = `https://wa.me/${cleanPhone.replace(/^\+/, "")}?text=${encodeURIComponent(
              `Hi ${order.customerName}! Thank you for your order #${order.orderNumber} (${formatINR(
                order.totalAmount
              )}) at The Saar Studio. Your artwork is reserved—here are the UPI details to confirm dispatch:`
            )}`;

            return (
              <article
                key={order.id}
                className="bg-white border border-[#E6E0D6] rounded-xl p-5 sm:p-6 shadow-[0_8px_24px_-18px_rgba(20,20,19,0.12)] space-y-5"
              >
                {/* Top Order Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EAE3D8]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-1">
                      <span className="text-sm font-semibold text-[#141413]">
                        Order #{order.orderNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-medium ${statusMeta.badge}`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6256]">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-cormorant font-semibold text-2xl text-[#141413]">
                      {formatINR(order.totalAmount)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      aria-label={`Update status for order ${order.orderNumber}`}
                      className="rounded-full border border-[#CFC7B9] bg-[#FAF8F5] px-4 py-1.5 text-xs font-medium text-[#141413] outline-none focus:border-[#9E6240]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Middle Grid: Artworks & Collector Details */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Artworks List */}
                  <div className="lg:col-span-6 space-y-2.5">
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-[#786F64] font-semibold">
                      Artworks Ordered
                    </span>
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-[#FAF8F5] border border-[#EAE3D8]"
                      >
                        <div className="relative w-12 h-14 rounded-sm overflow-hidden bg-[#EFE9DF] flex-shrink-0">
                          {item.productImage ? (
                            <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-cormorant font-semibold text-lg text-[#141413] truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-[#6B6256] truncate">
                            {item.mediumSummary || "Artwork"} • Qty {item.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#141413]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Collector Shipping Card */}
                  <div className="lg:col-span-6 flex flex-col justify-between p-4 rounded-lg bg-[#FAF8F5] border border-[#EAE3D8] space-y-3">
                    <div className="space-y-1.5 text-xs text-[#3D3730]">
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#786F64] font-semibold mb-1">
                        Collector &amp; Shipping Details
                      </span>
                      <p className="text-sm font-semibold text-[#141413]">{order.customerName}</p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#9E6240]" />
                        <span>{order.customerEmail}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#9E6240]" />
                        <span>{order.customerPhone}</span>
                      </p>
                      <p className="flex items-start gap-2 pt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9E6240] flex-shrink-0 mt-0.5" />
                        <span>
                          {order.shippingAddress}, {order.city}, {order.state} – {order.pincode}
                        </span>
                      </p>
                      {order.notes && (
                        <p className="pt-1 italic text-[#5A5248]">Note: “{order.notes}”</p>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap gap-2">
                      <a
                        href={whatsappReplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors"
                      >
                        <FaWhatsapp className="text-sm" />
                        <span>Message {order.customerName.split(" ")[0]} on WhatsApp</span>
                      </a>
                      <a
                        href={`mailto:${order.customerEmail}?subject=${encodeURIComponent(
                          `Regarding your order #${order.orderNumber} — The Saar Studio`
                        )}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#CFC7B9] bg-white text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Reply via Email</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
