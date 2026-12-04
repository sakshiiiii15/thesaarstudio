"use client";

import React, { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { Mail, Trash2 } from "lucide-react";
import {
  deleteVipSubscriber,
  getVipSubscribersForAdmin,
  VipEntry,
} from "../../../../../app/actions/order-actions";
import { useToast } from "../../../../../hooks/use-toast";

export default function AdminVipPage() {
  const { toast } = useToast();
  const [entries, setEntries] = useState<VipEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getVipSubscribersForAdmin()
      .then(setEntries)
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    const res = await deleteVipSubscriber(id);
    if (res.success) {
      setEntries((prev) => prev.filter((e) => e.id !== id));
      toast({ title: "Removed from VIP list" });
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="pb-6 border-b border-[#E6E0D6]">
        <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-1">
          Handcrafted Gifts Release
        </span>
        <h1 className="font-cormorant font-normal text-4xl text-[#141413]">VIP Waitlist</h1>
        <p className="text-xs sm:text-sm text-[#6B6256] mt-1">
          Collectors who requested early notification ahead of your Handcrafted Gifts &amp; Keepsakes launch.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[#EFE9DF] animate-pulse" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-dashed border-[#DDD5C7] rounded-xl p-12 text-center">
          <p className="font-cormorant italic text-2xl text-[#5A5248] mb-1">No VIP signups yet</p>
          <p className="text-xs sm:text-sm text-[#786F64]">
            When visitors click “VIP Notification” on your homepage announcement banner, they appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E6E0D6] rounded-xl divide-y divide-[#F0EAE0] overflow-hidden">
          {entries.map((entry) => {
            const isEmail = entry.contact.includes("@");
            const cleanDigits = entry.contact.replace(/[^\d]/g, "");
            const contactUrl = isEmail
              ? `mailto:${entry.contact}?subject=${encodeURIComponent(
                  "Early Access: The Saar Studio Handcrafted Gifts & Keepsakes"
                )}`
              : `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                  `Hi${entry.name ? ` ${entry.name}` : ""}! Thank you for joining the VIP preview list for The Saar Studio's Handcrafted Gifts & Keepsakes launch.`
                )}`;

            return (
              <div
                key={entry.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F5]/60 transition-colors"
              >
                <div>
                  <p className="font-medium text-sm text-[#141413]">
                    {entry.name || "Studio Visitor"}
                  </p>
                  <p className="text-xs text-[#5A5248]">{entry.contact}</p>
                  <p className="text-[11px] text-[#8C8275] mt-0.5">
                    Joined{" "}
                    {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <a
                    href={contactUrl}
                    target={isEmail ? undefined : "_blank"}
                    rel={isEmail ? undefined : "noopener noreferrer"}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors"
                  >
                    {isEmail ? <Mail className="w-3.5 h-3.5" /> : <FaWhatsapp className="text-sm" />}
                    <span>{isEmail ? "Send Email" : "Message on WhatsApp"}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Remove VIP signup"
                    className="p-2 rounded-full border border-[#E6E0D6] text-[#786F64] hover:text-destructive hover:border-destructive/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
