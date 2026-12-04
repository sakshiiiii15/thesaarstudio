"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "../../app/models/product";
import { extractArtworkMeta, formatINR } from "../../lib/artwork-utils";

const GalleryArtworkCard = ({ item }: { item: Product }) => {
  const meta = extractArtworkMeta(item);

  return (
    <article className="group flex flex-col h-full text-left">
      <Link
        href={`/shop/product/${item.id}`}
        className="relative aspect-[4/5] w-full rounded-sm overflow-hidden bg-[#F2ECE1] border border-[#E6E0D6] mb-4 block"
      >
        {item.imageUrls && item.imageUrls[0] ? (
          <Image
            src={item.imageUrls[0]}
            alt={item.name}
            fill
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-cormorant italic text-[#8A7F72]">
            Artwork Piece
          </div>
        )}
      </Link>

      <div className="flex flex-col flex-grow px-0.5">
        <h3 className="font-cormorant font-semibold text-xl sm:text-[22px] text-[#141413] group-hover:text-[#9E6240] transition-colors leading-snug">
          <Link href={`/shop/product/${item.id}`}>{item.name}</Link>
        </h3>

        <p className="text-xs sm:text-[13px] text-[#6B6256] mt-0.5">{meta.summaryLine}</p>

        <div className="mt-auto pt-3 border-t border-[#EAE3D8] flex items-center justify-between gap-3">
          <span className="text-sm sm:text-[15px] font-semibold text-[#141413]">{formatINR(item.price)}</span>

          <Link
            href={`/shop/product/${item.id}`}
            className="px-4 py-1.5 rounded-full border border-[#C8C0B4] bg-white text-[11px] sm:text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-colors duration-200"
          >
            View Piece
          </Link>
        </div>
      </div>
    </article>
  );
};

export default GalleryArtworkCard;
