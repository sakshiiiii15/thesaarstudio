"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { useBag } from "../../../../components/BagProvider";
import {
  getCollectorProfile,
  OrderSummary,
  placeEmailOrder,
} from "../../../../app/actions/order-actions";
import { WebData } from "../../../../data/web-data";
import { formatINR } from "../../../../lib/artwork-utils";
import { useToast } from "../../../../hooks/use-toast";

export default function CheckoutPage() {
  const { items, subtotal, clearBag } = useBag();
  const { toast } = useToast();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderSummary | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    getCollectorProfile().then((prof) => {
      if (!prof) return;
      setIsSignedIn(true);
      if (prof.name) setCustomerName(prof.name);
      if (prof.email) setCustomerEmail(prof.email);
      if (prof.phone) setCustomerPhone(prof.phone);
      if (prof.addressLine) setShippingAddress(prof.addressLine);
      if (prof.city) setCity(prof.city);
      if (prof.state) setStateName(prof.state);
      if (prof.pincode) setPincode(prof.pincode);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    const res = await placeEmailOrder({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state: stateName,
      pincode,
      notes,
      items: items.map((item) => ({
        productId: item.id,
        productName: item.name,
        productImage: item.imageUrl,
        mediumSummary: item.mediumSummary,
        price: item.price,
        quantity: item.quantity,
      })),
    });
    setSubmitting(false);

    if (!res.success || !res.order) {
      toast({
        variant: "destructive",
        title: "Order could not be placed",
        description: res.message,
      });
      return;
    }

    setConfirmedOrder(res.order);
    clearBag();
    toast({
      title: `Order #${res.order.orderNumber} Confirmed`,
      description: "Your artwork order has been confirmed and saved to The Saar Studio.",
    });
  };

  if (confirmedOrder) {
    const orderItemsText = confirmedOrder.items
      .map((i) => `${i.productName} x${i.quantity} (${formatINR(i.price * i.quantity)})`)
      .join(", ");

    const whatsappSummary = `${WebData.whatsappLink}?text=${encodeURIComponent(
      `Hi Sakshi! I just placed Order #${confirmedOrder.orderNumber} (${formatINR(
        confirmedOrder.totalAmount
      )}) on The Saar Studio.\nPieces: ${orderItemsText}\nDelivery: ${confirmedOrder.shippingAddress}, ${
        confirmedOrder.city
      }, ${confirmedOrder.state} - ${confirmedOrder.pincode}\nPlease share UPI / payment confirmation details!`
    )}`;

    const mailtoSummary = `${WebData.emailLink}?subject=${encodeURIComponent(
      `Order Confirmation #${confirmedOrder.orderNumber} — ${confirmedOrder.customerName}`
    )}&body=${encodeURIComponent(
      `Hi Sakshi,\n\nI just placed an order on The Saar Studio:\n\nOrder Number: #${confirmedOrder.orderNumber}\nItems: ${orderItemsText}\nTotal: ${formatINR(
        confirmedOrder.totalAmount
      )}\n\nDelivery Details:\n${confirmedOrder.customerName}\nPhone: ${confirmedOrder.customerPhone}\nEmail: ${
        confirmedOrder.customerEmail
      }\nAddress: ${confirmedOrder.shippingAddress}, ${confirmedOrder.city}, ${confirmedOrder.state} - ${
        confirmedOrder.pincode
      }\n${confirmedOrder.notes ? `Note: ${confirmedOrder.notes}\n` : ""}\nPlease confirm availability and share UPI / bank transfer details.\n`
    )}`;

    return (
      <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20 px-4 sm:px-8">
        <div className="max-w-2xl mx-auto bg-white border border-[#DDD5C7] rounded-xl p-6 sm:p-10 shadow-[0_14px_40px_-20px_rgba(20,20,19,0.16)] text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#EAE3D8]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#EFE5DC] text-[#9E6240] flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold">
                  Order Confirmed
                </span>
                <h1 className="font-cormorant font-semibold text-3xl text-[#141413]">
                  Thank you, {confirmedOrder.customerName}
                </h1>
              </div>
            </div>

            <span className="px-3.5 py-1.5 rounded-full bg-[#E7EFE8] border border-[#C5DEC8] text-[#285E34] text-xs font-semibold">
              Status: Order Confirmed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs sm:text-sm bg-[#FAF8F5] border border-[#EAE3D8] rounded-lg p-4">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#786F64]">Order Number</span>
              <span className="font-semibold text-[#141413]">#{confirmedOrder.orderNumber}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#786F64]">Collector Email</span>
              <span className="font-medium text-[#141413]">{confirmedOrder.customerEmail}</span>
            </div>
            <div className="sm:col-span-2">
              <span className="block text-[10px] uppercase tracking-wider text-[#786F64]">Shipping To</span>
              <span className="text-[#3D3730]">
                {confirmedOrder.shippingAddress}, {confirmedOrder.city}, {confirmedOrder.state} –{" "}
                {confirmedOrder.pincode} ({confirmedOrder.customerPhone})
              </span>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {confirmedOrder.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2 border-b border-[#F0EAE0]">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-14 rounded-sm overflow-hidden bg-[#F2ECE1] flex-shrink-0">
                    {item.productImage ? (
                      <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-[#141413]">{item.productName}</p>
                    <p className="text-xs text-[#6B6256]">
                      {item.mediumSummary || "Artwork"} • Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#141413]">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-medium text-[#5A5248]">Total Order Value (INR)</span>
              <span className="font-cormorant font-semibold text-3xl text-[#141413]">
                {formatINR(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-[#F5F1EA] border border-[#E6E0D6] p-4 mb-6 text-xs text-[#4A433B] leading-relaxed">
            <strong className="text-[#141413]">Next Step (No Gateway Fee):</strong> Your order is saved with Sakshi
            Tiwari at The Saar Studio. Send the quick summary below via WhatsApp or your Email app to receive UPI /
            bank transfer confirmation and dispatch details.
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappSummary}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors"
              >
                <FaWhatsapp className="text-base" />
                <span>Send Order on WhatsApp</span>
              </a>

              <a
                href={mailtoSummary}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full border border-[#C8C0B4] bg-white text-[#141413] text-xs sm:text-sm font-medium hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Send via Email App</span>
              </a>
            </div>

            {isSignedIn ? (
              <Link
                href="/account"
                className="inline-flex items-center justify-center py-2.5 px-6 rounded-full border border-[#E6E0D6] bg-[#FAF8F5] text-[#5A5248] text-xs font-medium hover:text-[#141413] transition-colors"
              >
                View Order Status in My Account →
              </Link>
            ) : (
              <Link
                href="/shop"
                className="inline-flex items-center justify-center py-2.5 px-6 rounded-full border border-[#E6E0D6] bg-[#FAF8F5] text-[#5A5248] text-xs font-medium hover:text-[#141413] transition-colors"
              >
                Continue Exploring Gallery →
              </Link>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[75vh] bg-[#FAF8F5] pt-32 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <h1 className="font-cormorant text-4xl text-[#141413] mb-3">Your Collector Bag is Empty</h1>
        <p className="text-sm text-[#6B6256] mb-6 max-w-md">
          Choose an original painting or archival print from the gallery to place an order request via email.
        </p>
        <Link
          href="/shop"
          className="px-7 py-3 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors"
        >
          Browse The Gallery Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="mb-8 pb-6 border-b border-[#E6E0D6] flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/shop" className="text-xs uppercase tracking-[0.18em] text-[#9E6240] font-semibold">
              ← Return to Gallery
            </Link>
            <h1 className="font-cormorant font-normal text-4xl sm:text-5xl text-[#141413] mt-1">
              Studio Order Checkout
            </h1>
            <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
              Confirm your artwork reservation via email—zero online card fee; pay securely via UPI or bank transfer once
              Sakshi confirms dispatch.
            </p>
          </div>

          {!isSignedIn && (
            <Link
              href="/sign-in"
              className="text-xs font-medium text-[#9E6240] underline underline-offset-4 hover:text-[#7E4D32]"
            >
              Already have an account? Sign in to auto-fill →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Collector Details Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white border border-[#E6E0D6] rounded-xl p-6 sm:p-8 space-y-4 text-left"
          >
            <h2 className="font-cormorant font-semibold text-2xl text-[#141413] mb-2">
              Collector &amp; Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">Phone / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3D3730] mb-1">Email Address (for order confirmation) *</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3D3730] mb-1">Complete Delivery Address *</label>
              <textarea
                rows={2}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House / Flat No., Building, Street, Area"
                className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3D3730] mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400001"
                  className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3D3730] mb-1">
                Framing or Studio Note (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any framing preference, gift note, or preferred delivery timing..."
                className="w-full rounded-lg border border-[#DDD5C7] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#141413] outline-none focus:border-[#9E6240]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? "Confirming Your Order..." : "Place & Confirm Order"}</span>
            </button>
          </form>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E6E0D6] rounded-xl p-6 sm:p-7 space-y-5 text-left">
            <h2 className="font-cormorant font-semibold text-2xl text-[#141413]">Order Summary</h2>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 pb-3 border-b border-[#EAE3D8]">
                  <div className="relative w-14 h-16 rounded-sm overflow-hidden bg-[#F2ECE1] flex-shrink-0">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-cormorant font-semibold text-lg text-[#141413] truncate">{item.name}</p>
                    {item.mediumSummary && (
                      <p className="text-[11px] text-[#6B6256] truncate">{item.mediumSummary}</p>
                    )}
                    <p className="text-xs text-[#786F64]">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-[#141413]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#5A5248]">
                <span>Artwork Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#5A5248]">
                <span>Packaging &amp; Shipping</span>
                <span className="text-xs text-[#786F64]">Confirmed via email</span>
              </div>
              <div className="pt-3 border-t border-[#EAE3D8] flex items-center justify-between">
                <span className="font-medium text-[#141413]">Total (INR)</span>
                <span className="font-cormorant font-semibold text-3xl text-[#141413]">{formatINR(subtotal)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-[#FAF8F5] border border-[#EAE3D8] p-3.5 flex items-start gap-2.5 text-xs text-[#5A5248]">
              <ShieldCheck className="w-4 h-4 text-[#9E6240] flex-shrink-0 mt-0.5" />
              <span>
                Your order is reserved immediately and confirmed on screen and by email. You pay via UPI or bank transfer
                only after confirmation.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
