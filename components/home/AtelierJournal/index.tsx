"use client";

import React, { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { X, Check } from "lucide-react";
import { WebData } from "../../../data/web-data";
import { useToast } from "../../../hooks/use-toast";
import { saveVipSubscriber } from "../../../app/actions/order-actions";

const BotanicalBranchLeft = () => (
  <svg
    className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 h-[88%] w-auto pointer-events-none text-[#7B7268]"
    viewBox="0 0 180 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M-6 205C36 168 72 132 102 82C118 55 129 36 142 22"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.45"
      strokeLinecap="round"
    />
    <path
      d="M35 166C55 168 78 160 95 142C75 132 52 138 35 166Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M37 165C60 155 77 148 92 143" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M66 130C42 122 25 102 20 80C46 82 62 102 66 130Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M64 128C48 112 34 96 23 82" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M84 108C108 108 134 98 152 80C128 70 102 80 84 108Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M86 106C110 96 130 88 148 81" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M112 68C92 56 80 35 84 14C104 22 115 44 112 68Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <circle cx="144" cy="20" r="3" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.45" />
    <circle cx="155" cy="36" r="2.2" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.4" />
  </svg>
);

const BotanicalBranchRight = () => (
  <svg
    className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 h-[88%] w-auto pointer-events-none text-[#7B7268] scale-x-[-1]"
    viewBox="0 0 180 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M-6 205C36 168 72 132 102 82C118 55 129 36 142 22"
      stroke="currentColor"
      strokeWidth="1"
      strokeOpacity="0.45"
      strokeLinecap="round"
    />
    <path
      d="M35 166C55 168 78 160 95 142C75 132 52 138 35 166Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M37 165C60 155 77 148 92 143" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M66 130C42 122 25 102 20 80C46 82 62 102 66 130Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M64 128C48 112 34 96 23 82" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M84 108C108 108 134 98 152 80C128 70 102 80 84 108Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <path d="M86 106C110 96 130 88 148 81" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.35" />
    <path
      d="M112 68C92 56 80 35 84 14C104 22 115 44 112 68Z"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <circle cx="144" cy="20" r="3" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.45" />
    <circle cx="155" cy="36" r="2.2" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.4" />
  </svg>
);

const AtelierJournal = () => {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    await saveVipSubscriber(name, contact);
    setSubmitted(true);
    toast({
      title: "You are on the VIP Preview List",
      description: "We will notify you ahead of the Handcrafted Gifts & Keepsakes launch.",
    });
  };

  const whatsappPreviewUrl = `${WebData.whatsappLink}?text=${encodeURIComponent(
    `Hi Sakshi! I'd love to join the VIP early-access list for The Saar Studio's Handcrafted Gifts & Keepsakes launch.${
      name.trim() ? ` My name is ${name.trim()}.` : ""
    }`
  )}`;

  return (
    <section
      id="handmade-gifts"
      className="py-14 sm:py-20 bg-[#FAF8F5] flex items-center justify-center px-4 sm:px-6 scroll-mt-24"
    >
      {/* Thin-Bordered Botanical Stationery Announcement Card (Screenshot 1) */}
      <div className="relative w-full max-w-[960px] bg-[#FAF8F5] border border-[#CFC7B9] rounded-lg px-6 sm:px-20 py-10 sm:py-14 overflow-hidden text-center">
        <BotanicalBranchLeft />
        <BotanicalBranchRight />

        <div className="relative z-10 max-w-md mx-auto">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6B6256] font-medium mb-2.5">
            Announcement
          </p>

          <h2 className="font-cormorant font-normal text-2xl sm:text-[32px] text-[#141413] leading-snug mb-6">
            The Saar Studio — Handcrafted Gifts &amp; Keepsakes, Launching Soon
          </h2>

          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-[#141413] text-[#FAF8F5] text-xs font-medium tracking-wide hover:bg-[#9E6240] transition-colors duration-200 shadow-sm"
          >
            VIP Notification
          </button>
        </div>
      </div>

      {/* VIP Early-Access Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[10000] bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="vip-modal-title"
        >
          <div
            className="relative w-full max-w-md bg-[#FAF8F5] border border-[#DDD5C7] rounded-xl p-6 sm:p-8 shadow-xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close VIP notification modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#E6E0D6] bg-white flex items-center justify-center text-[#5A5248] hover:text-[#141413] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-[#9E6240] font-semibold mb-1.5">
              Private Studio Release
            </span>
            <h3 id="vip-modal-title" className="font-cormorant font-semibold text-2xl sm:text-3xl text-[#141413] mb-2">
              Handcrafted Gifts &amp; Keepsakes
            </h3>
            <p className="text-xs sm:text-sm text-[#5A5248] leading-relaxed mb-5">
              Join our small-batch collector preview list for early access before the public release.
            </p>

            {submitted ? (
              <div className="rounded-lg border border-[#DDD5C7] bg-white p-5 text-center">
                <div className="w-10 h-10 rounded-full bg-[#EFE5DC] text-[#9E6240] flex items-center justify-center mx-auto mb-3">
                  <Check className="w-5 h-5" />
                </div>
                <p className="font-cormorant font-semibold text-xl text-[#141413] mb-1">
                  You’re on the Preview List
                </p>
                <p className="text-xs text-[#6B6256] mb-4">
                  Want instant updates on WhatsApp too? Message Sakshi directly below.
                </p>
                <a
                  href={whatsappPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-[#141413] text-[#FAF8F5] text-xs font-medium hover:bg-[#9E6240] transition-colors"
                >
                  <FaWhatsapp className="text-sm text-[#25D366]" />
                  <span>Confirm via WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="vip-name" className="block text-xs font-medium text-[#3D3730] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="vip-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full rounded-lg border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8275] outline-none focus:border-[#9E6240]"
                  />
                </div>
                <div>
                  <label htmlFor="vip-contact" className="block text-xs font-medium text-[#3D3730] mb-1.5">
                    Email or WhatsApp Number
                  </label>
                  <input
                    id="vip-contact"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@example.com or +91 ..."
                    className="w-full rounded-lg border border-[#DDD5C7] bg-white px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8275] outline-none focus:border-[#9E6240]"
                  />
                </div>

                <div className="pt-1 flex flex-col gap-2.5">
                  <button
                    type="submit"
                    className="w-full py-2.5 px-5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors"
                  >
                    Request Early Access
                  </button>
                  <a
                    href={whatsappPreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-5 rounded-full border border-[#CFC7B9] bg-white text-[#141413] text-xs font-medium hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
                  >
                    <FaWhatsapp className="text-sm text-[#25D366]" />
                    <span>Message Directly on WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default AtelierJournal;
