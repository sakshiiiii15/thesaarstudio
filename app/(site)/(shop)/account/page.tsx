"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { CheckCircle2, LogOut, Package, User as UserIcon } from "lucide-react";
import { doSignOut } from "../../../../app/actions/auth-actions";
import {
  CollectorProfile,
  getCollectorProfile,
  getMyOrders,
  OrderSummary,
  updateCollectorProfile,
} from "../../../../app/actions/order-actions";
import { formatINR } from "../../../../lib/artwork-utils";
import { useToast } from "../../../../hooks/use-toast";

const STATUS_BADGE: Record<string, { label: string; style: string }> = {
  ORDER_CONFIRMED: {
    label: "Order Confirmed",
    style: "bg-[#EFE5DC] text-[#7E4D32] border-[#DEC9B8]",
  },
  PAYMENT_RECEIVED: {
    label: "Payment Confirmed",
    style: "bg-[#E7EFE8] text-[#285E34] border-[#C5DEC8]",
  },
  SHIPPED: {
    label: "Dispatched",
    style: "bg-[#E6ECF5] text-[#25446E] border-[#C4D3EA]",
  },
  DELIVERED: {
    label: "Delivered",
    style: "bg-[#EFE9DF] text-[#141413] border-[#DDD5C7]",
  },
};

export default function CollectorAccountPage() {
  const { status } = useSession();
  const { toast } = useToast();
  const [profile, setProfile] = useState<CollectorProfile | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  useEffect(() => {
    if (status === "loading") return;

    let active = true;
    Promise.all([getCollectorProfile(), getMyOrders()])
      .then(([prof, ord]) => {
        if (!active) return;
        setProfile(prof);
        setOrders(ord);
        if (prof) {
          setName(prof.name);
          setPhone(prof.phone);
          setAddressLine(prof.addressLine);
          setCity(prof.city);
          setStateName(prof.state);
          setPincode(prof.pincode);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [status]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateCollectorProfile({
      name,
      phone,
      addressLine,
      city,
      state: stateName,
      pincode,
    });
    setSaving(false);

    toast({
      variant: res.success ? "default" : "destructive",
      title: res.success ? "Saved" : "Could not update",
      description: res.message,
    });
  };

  if (loading || status === "loading") {
    return (
      <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20 px-4">
        <div className="max-w-[1040px] mx-auto animate-pulse space-y-6">
          <div className="h-10 w-64 bg-[#EAE3D8] rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 h-72 bg-[#EFE9DF] rounded-lg" />
            <div className="lg:col-span-7 h-72 bg-[#EFE9DF] rounded-lg" />
          </div>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-[75vh] bg-[#FAF8F5] pt-32 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <span className="text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-2">
          Collector Account
        </span>
        <h1 className="font-cormorant text-4xl text-[#141413] mb-3">Sign in to view your orders</h1>
        <p className="text-sm text-[#6B6256] max-w-md mb-7">
          Create a collector account or sign in to save your delivery address and check the status of your artwork orders.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/sign-in"
            className="px-7 py-3 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="px-7 py-3 rounded-full border border-[#C8C0B4] bg-white text-[#141413] text-xs sm:text-sm font-medium hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
          >
            Create Account
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 mb-8 border-b border-[#E6E0D6]">
          <div>
            <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1.5">
              Collector Sanctuary
            </span>
            <h1 className="font-cormorant font-normal text-4xl sm:text-5xl text-[#141413]">
              Welcome, {profile.name || "Collector"}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6256] mt-1">{profile.email}</p>
          </div>

          <div className="flex items-center gap-3">
            {profile.isAdmin && (
              <Link
                href="/dashboard"
                className="px-5 py-2 rounded-full border border-[#C8C0B4] bg-white text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
              >
                Studio Admin
              </Link>
            )}
            <button
              type="button"
              onClick={() => doSignOut()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#DDD5C7] bg-white text-xs font-medium text-[#5A5248] hover:text-[#141413] hover:border-[#141413] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Collector Saved Shipping Profile */}
          <section className="lg:col-span-5 bg-white border border-[#E6E0D6] rounded-xl p-6 sm:p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <UserIcon className="w-4 h-4 text-[#9E6240]" />
              <h2 className="font-cormorant font-semibold text-2xl text-[#141413]">
                Contact &amp; Delivery Details
              </h2>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">Delivery Address</label>
                <textarea
                  rows={2}
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#3D3730] mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D3730] mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3D3730] mb-1">PIN Code</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3 py-2 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-2 py-2.5 px-5 rounded-full bg-[#141413] text-[#FAF8F5] text-xs font-medium hover:bg-[#9E6240] transition-colors disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Profile Details"}
              </button>
            </form>
          </section>

          {/* Right: Collector Orders List */}
          <section className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-[#9E6240]" />
                <h2 className="font-cormorant font-semibold text-2xl text-[#141413]">
                  Your Artwork Orders
                </h2>
              </div>
              <Link href="/shop" className="text-xs font-medium text-[#9E6240] hover:underline">
                Browse Artworks →
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white border border-dashed border-[#DDD5C7] rounded-xl p-10 text-center">
                <p className="font-cormorant italic text-2xl text-[#5A5248] mb-2">
                  No orders placed yet
                </p>
                <p className="text-xs sm:text-sm text-[#786F64] mb-5 max-w-sm mx-auto">
                  When you place an artwork order via email, its live confirmation and shipping status appear right here.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-2.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors"
                >
                  Explore Gallery Works
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const badge = STATUS_BADGE[order.status] || {
                  label: order.status,
                  style: "bg-[#EFE9DF] text-[#141413] border-[#DDD5C7]",
                };

                return (
                  <article
                    key={order.id}
                    className="bg-white border border-[#E6E0D6] rounded-xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EAE3D8]">
                      <div>
                        <span className="text-xs font-semibold text-[#141413] tracking-wide">
                          Order #{order.orderNumber}
                        </span>
                        <span className="block text-[11px] text-[#786F64]">
                          Placed on{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium ${badge.style}`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {badge.label}
                        </span>
                        <span className="font-cormorant font-semibold text-xl text-[#141413]">
                          {formatINR(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <div className="relative w-12 h-14 rounded-sm overflow-hidden bg-[#F2ECE1] flex-shrink-0">
                            {item.productImage ? (
                              <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                            ) : null}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#141413] truncate">{item.productName}</p>
                            {item.mediumSummary && (
                              <p className="text-xs text-[#6B6256] truncate">{item.mediumSummary}</p>
                            )}
                          </div>
                          <span className="text-xs font-medium text-[#3D3730]">
                            × {item.quantity} • {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-xs text-[#6B6256]">
                      Delivery to: {order.shippingAddress}, {order.city}, {order.state} – {order.pincode}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
