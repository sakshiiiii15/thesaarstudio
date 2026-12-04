"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Product } from "../../../app/models/product";
import { getProducts } from "../../../app/actions/product-actions";
import { classifyArtworkKind } from "../../../lib/artwork-utils";
import SingleItem from "./SingleItem";

type FilterTab = "all" | "originals" | "prints";

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "[All Works]" },
  { key: "originals", label: "[Originals]" },
  { key: "prints", label: "[Art Prints]" },
];

const BestSeller = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((_products) => {
        if (active) setProducts(_products.filter((p) => p.isActive !== false));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((item) => classifyArtworkKind(item) === activeFilter);
  }, [products, activeFilter]);

  return (
    <section className="overflow-hidden py-16 sm:py-20 border-b border-[#E6E0D6] bg-[#FAF8F5]">
      <div className="max-w-[1140px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Centered Header + Minimal Bracketed Filter Tabs (Screenshot 1) */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-cormorant font-normal text-3xl sm:text-4xl text-[#141413] tracking-tight mb-4">
            The Gallery Collection
          </h2>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7" role="tablist" aria-label="Filter gallery artworks">
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`text-xs sm:text-[13px] tracking-wide transition-colors duration-200 pb-0.5 ${
                    isSelected
                      ? "text-[#141413] font-semibold underline underline-offset-4 decoration-[#141413]"
                      : "text-[#786F64] hover:text-[#141413] font-normal"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {[0, 1, 2].map((slot) => (
              <div key={slot} className="animate-pulse">
                <div className="aspect-[4/5] bg-[#EFE9DF] rounded-md mb-4" />
                <div className="h-5 w-1/2 bg-[#EAE3D8] rounded mb-2" />
                <div className="h-3.5 w-2/3 bg-[#EFE9DF] rounded mb-2" />
                <div className="h-4 w-1/4 bg-[#EAE3D8] rounded" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {filteredProducts.slice(0, 6).map((item) => (
              <SingleItem item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center border border-dashed border-[#DDD5C7] rounded-lg bg-[#F7F3EC]">
            <p className="font-cormorant italic text-xl text-[#6B6256]">
              No works currently displayed in this selection.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-4 px-5 py-2 rounded-full border border-[#C5BDB0] bg-white text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] transition-colors"
            >
              Show All Works
            </button>
          </div>
        )}

        {/* Restrained Bottom Archive Link */}
        <div className="text-center mt-12 sm:mt-14">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold py-3 px-7 rounded-full border border-[#CFC7B9] bg-white text-[#141413] hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-all duration-300"
          >
            <span>Explore Full Archive</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
