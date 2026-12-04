"use client";

import React from "react";
import Link from "next/link";
import { WebData } from "../../data/web-data";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="overflow-hidden bg-[#141413] text-[#FAF8F5] border-t border-[#292622]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 xl:px-0 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
          {/* Column 1: Links & Artist Channels */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E9589] mb-4">
              Links
            </h4>
            <ul className="flex flex-col gap-3 text-sm text-[#EAE4DA]">
              <li>
                <a
                  href="https://instagram.com/my_artisticheart"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#C5A880] transition-colors"
                >
                  <FaInstagram className="text-sm text-[#C5A880]" />
                  <span>@my_artisticheart</span>
                </a>
              </li>
              <li>
                <a
                  href={WebData.instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#C5A880] transition-colors"
                >
                  <FaInstagram className="text-sm text-[#C5A880]" />
                  <span>@thesaarstudio</span>
                </a>
              </li>
              <li className="pt-1">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#A69E92]">
                  <Link href="/shop/category/cat-originals" className="hover:text-[#FAF8F5] transition-colors">
                    Original Paintings
                  </Link>
                  <Link href="/shop/category/cat-prints" className="hover:text-[#FAF8F5] transition-colors">
                    Fine Art Prints
                  </Link>
                  <Link href="/shop" className="hover:text-[#FAF8F5] transition-colors">
                    All Works
                  </Link>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 2: WhatsApp Direct */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E9589] mb-4">
              WhatsApp
            </h4>
            <ul className="flex flex-col gap-3 text-sm text-[#EAE4DA]">
              <li>
                <a
                  href={`${WebData.whatsappLink}?text=${encodeURIComponent(
                    "Hi Sakshi! I visited The Saar Studio website and would love to inquire about your artworks."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#C5A880] transition-colors"
                >
                  <FaWhatsapp className="text-base text-[#25D366]" />
                  <span>WhatsApp inquiries ({WebData.phoneNo})</span>
                </a>
              </li>
              <li className="text-xs text-[#9E9589] leading-relaxed max-w-xs">
                Direct collector assistance for original paintings, print sizing, and INR order guidance.
              </li>
            </ul>
          </div>

          {/* Column 3: Studio Notes */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E9589] mb-4">
              Studio notes
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-[#EAE4DA]">
              <li>
                <a href={WebData.emailLink} className="hover:text-[#C5A880] transition-colors">
                  {WebData.email}
                </a>
              </li>
              <li className="text-xs text-[#9E9589] leading-relaxed max-w-sm">
                Private studio viewings, bespoke commission inquiries, and archival framing consultations by Sakshi Tiwari.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Sub-footer Bottom Signature Bar */}
      <div className="border-t border-[#23201C] py-5 text-xs text-[#787066]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 xl:px-0 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>&copy; {year} The Saar Studio by Sakshi Tiwari. All rights reserved.</p>
          <p className="font-cormorant italic text-sm text-[#A69E92]">
            Crafted with soul, texture, and patience.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
