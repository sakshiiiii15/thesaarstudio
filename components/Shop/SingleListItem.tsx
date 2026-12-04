"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "../../app/models/product";
import { extractArtworkMeta, formatINR } from "../../lib/artwork-utils";

const SingleListItem = ({ item }: { item: Product }) => {
  const meta = extractArtworkMeta(item);

  return (
    <article className="group rounded-lg bg-white border border-[#E6E0D6] hover:border-[#9E6240]/50 transition-all duration-300 overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <Link
          href={`/shop/product/${item.id}`}
          className="relative w-full sm:w-[260px] aspect-[4/3] sm:aspect-square flex-shrink-0 bg-[#F2ECE1] overflow-hidden"
        >
          {item.imageUrls?.[0] ? (
            <Image
              src={item.imageUrls[0]}
              alt={item.name}
              fill
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 260px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-cormorant italic text-[#8A7F72]">
              Artwork Piece
            </div>
          )}
        </Link>

        <div className="flex-1 flex flex-col justify-between p-5 sm:p-7 text-left">
          <div>
            <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-[#9E6240] font-medium mb-1">
              {meta.editionLabel}
            </span>

            <h3 className="font-cormorant font-semibold text-2xl text-[#141413] group-hover:text-[#9E6240] transition-colors mb-1">
              <Link href={`/shop/product/${item.id}`}>{item.name}</Link>
            </h3>

            <p className="text-xs sm:text-sm text-[#6B6256] mb-3">{meta.summaryLine}</p>

            {item.description && (
              <p className="text-xs sm:text-sm text-[#5A5248] leading-relaxed line-clamp-2 max-w-2xl">
                {item.description}
              </p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EAE3D8] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-2.5">
              <span className="text-base sm:text-lg font-semibold text-[#141413]">{formatINR(item.price)}</span>
              {item.mrp > item.price && (
                <span className="text-xs text-[#8C8275] line-through">{formatINR(item.mrp)}</span>
              )}
            </div>

            <Link
              href={`/shop/product/${item.id}`}
              className="px-5 py-2 rounded-full border border-[#C8C0B4] bg-[#FAF8F5] text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-colors"
            >
              View Piece
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default SingleListItem;
