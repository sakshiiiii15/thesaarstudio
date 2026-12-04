"use client";

import React from "react";
import Image from "next/image";

const STUDIO_ASSURANCES = [
  {
    title: "Original & Hand-Signed",
    description: "Every canvas includes Sakshi Tiwari’s signature and a Certificate of Authenticity.",
  },
  {
    title: "Archival Pigments & Rag",
    description: "Created on Belgian linen and 310gsm acid-free cotton paper with lightfast oils.",
  },
  {
    title: "Protected Pan-India Delivery",
    description: "Custom museum wrapping and insured door-to-door delivery from our studio.",
  },
];

const AtelierProcess = () => {
  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5] border-b border-[#E6E0D6]">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Pure Atelier Worktable Photograph */}
          <div className="md:col-span-6">
            <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E2DBD0] bg-[#EFE9DF]">
              <Image
                src="/resources/gallery/atelier-process.jpg"
                alt="Mineral pigments, palette knives, and linen in The Saar Studio"
                fill
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>

          {/* Right: Philosophy Quote & Craft Note */}
          <div className="md:col-span-6 text-left">
            <span className="inline-block text-xs uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-2.5">
              The Atelier Process
            </span>
            <blockquote className="font-cormorant text-2xl sm:text-[30px] text-[#141413] leading-snug mb-4">
              “Art is the breath of the soul, rendered in color and form.”
            </blockquote>
            <p className="text-xs sm:text-sm text-[#5A5248] leading-relaxed">
              Every piece begins slowly—layering tactile pastes, warm mineral pigments, and thoughtful restraint until
              a quiet atmosphere settles onto linen.
            </p>
          </div>
        </div>

        {/* Restrained 3-Pillar Studio Assurances */}
        <div className="mt-12 pt-10 border-t border-[#EAE3D8] grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {STUDIO_ASSURANCES.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#9E6240] flex-shrink-0" />
              <div>
                <h3 className="font-cormorant font-semibold text-lg text-[#141413] leading-tight mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6B6256] leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AtelierProcess;
