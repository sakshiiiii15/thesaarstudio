"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { formatINR } from "../lib/artwork-utils";

export type BagItem = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  mediumSummary?: string;
  quantity: number;
};

type BagContextValue = {
  items: BagItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<BagItem, "quantity">, openDrawer?: boolean) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearBag: () => void;
  totalCount: number;
  subtotal: number;
};

const STORAGE_KEY = "saar_studio_collector_bag_v1";

const BagContext = createContext<BagContextValue | undefined>(undefined);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<BagItem, "quantity">, openDrawer = true) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) => (p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const clearBag = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <BagContext.Provider
      value={{
        items,
        drawerOpen,
        setDrawerOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearBag,
        totalCount,
        subtotal,
      }}
    >
      {children}

      {/* Slide-Over Collector Bag Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[10000] bg-black/45 backdrop-blur-[2px] flex justify-end"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Collector Bag"
        >
          <aside
            className="w-full max-w-md bg-[#FAF8F5] h-full border-l border-[#E6E0D6] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#E6E0D6] flex items-center justify-between">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold">
                  The Saar Studio
                </span>
                <h2 className="font-cormorant font-semibold text-2xl text-[#141413]">Collector Bag</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close collector bag"
                className="w-8 h-8 rounded-full border border-[#E6E0D6] bg-white flex items-center justify-center text-[#5A5248] hover:text-[#141413]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <ShoppingBag className="w-9 h-9 text-[#B8AE9E] mb-3" strokeWidth={1.3} />
                  <p className="font-cormorant italic text-xl text-[#5A5248] mb-1">Your bag is currently quiet</p>
                  <p className="text-xs text-[#786F64] max-w-xs mb-5">
                    Select an original canvas or archival print to request an order via email.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="px-5 py-2 rounded-full border border-[#C8C0B4] bg-white text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
                  >
                    Browse Gallery Works
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3 rounded-lg bg-white border border-[#E6E0D6]"
                  >
                    <div className="relative w-16 h-20 rounded-sm overflow-hidden bg-[#F2ECE1] flex-shrink-0">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                      ) : null}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between text-left">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-cormorant font-semibold text-lg text-[#141413] truncate">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#8C8275] hover:text-[#9E6240]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {item.mediumSummary && (
                          <p className="text-[11px] text-[#6B6256] truncate">{item.mediumSummary}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="inline-flex items-center gap-2 border border-[#DDD5C7] rounded-full px-2 py-0.5 bg-[#FAF8F5]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="text-[#5A5248] hover:text-[#141413]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-medium text-[#141413] min-w-[14px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                            className="text-[#5A5248] hover:text-[#141413]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#141413]">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#E6E0D6] bg-white space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5A5248]">Estimated Subtotal (INR)</span>
                  <span className="font-cormorant font-semibold text-2xl text-[#141413]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#786F64]">
                  No instant card payment required—submit your order request via email and confirm via UPI or transfer.
                </p>
                <Link
                  href="/checkout"
                  onClick={() => setDrawerOpen(false)}
                  className="block w-full text-center py-3 px-6 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors shadow-sm"
                >
                  Proceed to Email Order Checkout →
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </BagContext.Provider>
  );
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error("useBag must be used inside BagProvider");
  }
  return ctx;
}
