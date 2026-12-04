import React from "react";
import Image from "next/image";
import { Category } from "../../../app/models/category";
import Link from "next/link";

const SingleItem = ({ item }: { item: Category }) => {
  return (
    <Link
      href={`/shop/category/${item.id}`}
      className="group flex flex-col items-center text-center bg-white border border-[#E6E0D6] rounded-lg p-3.5 shadow-[0_10px_28px_-18px_rgba(20,20,19,0.16)] hover:border-[#9E6240]/50 hover:shadow-[0_14px_34px_-16px_rgba(20,20,19,0.2)] transition-all duration-300"
    >
      {/* Square Artwork Preview */}
      <div className="relative w-full aspect-square rounded-md overflow-hidden bg-[#F2ECE1] mb-3.5">
        {item.imageUrls && item.imageUrls[0] ? (
          <Image
            src={item.imageUrls[0]}
            alt={item.name}
            fill
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 90vw, 30vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-cormorant italic text-[#8A7F72]">
            Curated Collection
          </div>
        )}
      </div>

      {/* Collection Name */}
      <h3 className="font-cormorant font-semibold text-xl text-[#141413] group-hover:text-[#9E6240] transition-colors pb-1">
        {item.name}
      </h3>
    </Link>
  );
};

export default SingleItem;
