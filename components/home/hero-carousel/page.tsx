"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "../../../app/models/product";
import { getProductsMostPopular } from "../../../app/actions/product-actions";
import { extractArtworkMeta, formatINR } from "../../../lib/artwork-utils";

const HomeHeroCarousel = () => {
  const [featuredWorks, setFeaturedWorks] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProductsMostPopular()
      .then((items) => {
        if (active) setFeaturedWorks(items.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="overflow-hidden pt-28 sm:pt-32 lg:pt-36 pb-14 sm:pb-18 bg-[#FAF8F5] border-b border-[#E6E0D6]">
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Two-Column Artist Introduction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Sunlit Studio Photograph */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full rounded-sm overflow-hidden border border-[#E2DBD0] bg-[#EFE9DF] shadow-[0_18px_40px_-20px_rgba(20,20,19,0.2)]">
              <Image
                src="/resources/gallery/studio-easel.jpg"
                alt="Sakshi Tiwari painting studio with textured canvas on wooden easel"
                fill
                priority
                className="object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>

          {/* Right Column: Artist Identity, Manifesto & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center text-left">
            <h1 className="font-cormorant font-normal text-5xl sm:text-6xl lg:text-[62px] text-[#141413] tracking-tight leading-[1.02] mb-3.5">
              Sakshi Tiwari
            </h1>

            {/* Brand Affiliation Pill */}
            <div className="inline-flex items-center self-start mb-5 px-4 py-1.5 rounded-full bg-[#EFE5DC] text-xs font-medium text-[#5E4E42]">
              <span>
                Artist behind{" "}
                <a
                  href="https://instagram.com/my_artisticheart"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#141413] hover:text-[#9E6240] transition-colors"
                >
                  @my_artisticheart
                </a>{" "}
                • Founder of The Saar Studio
              </span>
            </div>

            <h2 className="font-cormorant text-2xl sm:text-[28px] text-[#141413] font-normal leading-snug mb-4">
              Where Soul Meets Canvas — <br className="hidden sm:inline" />
              Welcome to My Studio
            </h2>

            <p className="text-sm sm:text-[15px] text-[#4A433B] leading-relaxed mb-5 max-w-xl">
              Welcome to my studio. Through The Saar Studio and{" "}
              <a
                href="https://instagram.com/my_artisticheart"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#141413] underline underline-offset-4 decoration-[#C8C0B4] hover:text-[#9E6240] transition-colors"
              >
                @my_artisticheart
              </a>
              , I create textured original canvases, quiet fine art prints, and handmade pieces meant to bring calm
              and character to lived-in spaces.
            </p>

            {/* Delicate Handwritten Signature */}
            <div className="mb-7">
              <span className="font-cormorant italic text-3xl text-[#2A2622] tracking-wide">Sakshi Tiwari</span>
            </div>

            {/* Muted Terracotta Pill CTAs */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop/category/cat-originals"
                className="px-6 py-3 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-[13px] font-medium tracking-wide hover:bg-[#7E4D32] transition-colors duration-200 shadow-sm"
              >
                Explore Original Paintings
              </Link>
              <Link
                href="/shop/category/cat-prints"
                className="px-6 py-3 rounded-full border border-[#C8C0B4] bg-white text-[#141413] text-xs sm:text-[13px] font-medium tracking-wide hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-colors duration-200"
              >
                Browse Art Prints
              </Link>
            </div>
          </div>
        </div>

        {/* 4-Artwork Featured Preview Strip (Screenshot 2) */}
        <div className="mt-12 sm:mt-16 pt-10 border-t border-[#EAE3D8]">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {[0, 1, 2, 3].map((slot) => (
                <div key={slot} className="animate-pulse">
                  <div className="aspect-[5/4] bg-[#EFE9DF] rounded-sm mb-3" />
                  <div className="h-4 w-2/3 bg-[#EAE3D8] rounded mb-1.5" />
                  <div className="h-3 w-3/4 bg-[#EFE9DF] rounded mb-1" />
                  <div className="h-3.5 w-1/3 bg-[#EAE3D8] rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {featuredWorks.map((item) => {
                const meta = extractArtworkMeta(item);
                return (
                  <Link
                    key={item.id}
                    href={`/shop/product/${item.id}`}
                    className="group block text-left"
                  >
                    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-sm bg-[#F2ECE1] border border-[#E6E0D6] mb-3">
                      {item.imageUrls?.[0] ? (
                        <Image
                          src={item.imageUrls[0]}
                          alt={item.name}
                          fill
                          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, 25vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-cormorant italic text-xs text-[#8C8275]">
                          Studio Work
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#141413] group-hover:text-[#9E6240] transition-colors truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#6B6256] mt-0.5 truncate">{meta.summaryLine}</p>
                    <p className="text-xs sm:text-sm font-medium text-[#141413] mt-1">{formatINR(item.price)}</p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HomeHeroCarousel;
