"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import SingleGridItem from "../Shop/SingleGridItem";
import SingleListItem from "../Shop/SingleListItem";
import { Product } from "../../app/models/product";
import { Category } from "../../app/models/category";
import { getProducts, getProductsSearchQuery, getProductsUnderCategory } from "../../app/actions/product-actions";
import getCategories from "../../app/actions/category-actions";
import { classifyArtworkKind } from "../../lib/artwork-utils";

interface ShopPageComponentProps {
  categoryId?: string;
  searchQuery?: string;
}

type FilterTab = "all" | "originals" | "prints";

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "[All Works]" },
  { key: "originals", label: "[Originals]" },
  { key: "prints", label: "[Art Prints]" },
];

const ShopPageComponent = ({ categoryId, searchQuery }: ShopPageComponentProps) => {
  const [productStyle, setProductStyle] = useState<"grid" | "list">("grid");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const loadData = async () => {
      try {
        const [_categories, _products] = await Promise.all([
          getCategories(),
          categoryId
            ? getProductsUnderCategory(categoryId)
            : searchQuery
              ? getProductsSearchQuery(searchQuery)
              : getProducts(),
        ]);

        if (!active) return;
        setCategories(_categories);
        setProducts(_products.filter((p) => p.isActive !== false));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [categoryId, searchQuery]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId]
  );

  const displayedProducts = useMemo(() => {
    if (categoryId || searchQuery || activeFilter === "all") return products;
    return products.filter((item) => classifyArtworkKind(item) === activeFilter);
  }, [products, categoryId, searchQuery, activeFilter]);

  const pageTitle = activeCategory
    ? activeCategory.name
    : searchQuery
      ? `Search: “${decodeURIComponent(searchQuery)}”`
      : "The Gallery Collection";

  const pageSubtitle = activeCategory?.description
    ? activeCategory.description
    : searchQuery
      ? "Curated artworks matching your studio search."
      : "Original paintings, textured studies, and signed archival giclée prints in INR.";

  return (
    <section className="overflow-hidden relative pb-20 pt-10 sm:pt-14 bg-[#FAF8F5] min-h-[70vh]">
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Editorial Collection Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <Link
            href="/"
            className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-2 hover:underline"
          >
            ← Back to Studio Entrance
          </Link>
          <h1 className="font-cormorant font-normal text-4xl sm:text-5xl text-[#141413] tracking-tight mb-2.5">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6256] leading-relaxed">{pageSubtitle}</p>
        </div>

        {/* Minimal Toolbar */}
        <div className="border-y border-[#E6E0D6] py-3.5 mb-10 flex flex-wrap items-center justify-between gap-4">
          {/* Left: Category / Work Filter Links */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {!categoryId && !searchQuery ? (
              FILTER_TABS.map((tab) => {
                const isSelected = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFilter(tab.key)}
                    className={`text-xs sm:text-[13px] tracking-wide transition-colors ${
                      isSelected
                        ? "text-[#141413] font-semibold underline underline-offset-4"
                        : "text-[#786F64] hover:text-[#141413]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })
            ) : (
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-[13px]">
                <Link
                  href="/shop"
                  className="text-[#786F64] hover:text-[#141413] transition-colors"
                >
                  [All Works]
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop/category/${cat.id}`}
                    className={`transition-colors ${
                      cat.id === categoryId
                        ? "text-[#141413] font-semibold underline underline-offset-4"
                        : "text-[#786F64] hover:text-[#141413]"
                    }`}
                  >
                    [{cat.name}]
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Count & Grid/List Switcher */}
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-xs text-[#786F64]">
              {loading ? "Loading..." : `${displayedProducts.length} ${displayedProducts.length === 1 ? "piece" : "pieces"}`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setProductStyle("grid")}
                aria-label="Grid view"
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                  productStyle === "grid"
                    ? "bg-[#141413] border-[#141413] text-[#FAF8F5]"
                    : "bg-white border-[#DDD5C7] text-[#5A5248] hover:border-[#141413]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setProductStyle("list")}
                aria-label="List view"
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                  productStyle === "list"
                    ? "bg-[#141413] border-[#141413] text-[#FAF8F5]"
                    : "bg-white border-[#DDD5C7] text-[#5A5248] hover:border-[#141413]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Artworks Display */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {[0, 1, 2, 3, 4, 5].map((slot) => (
              <div key={slot} className="animate-pulse">
                <div className="aspect-[4/5] bg-[#EFE9DF] rounded-sm mb-4" />
                <div className="h-5 w-1/2 bg-[#EAE3D8] rounded mb-2" />
                <div className="h-3.5 w-2/3 bg-[#EFE9DF] rounded mb-2" />
                <div className="h-4 w-1/4 bg-[#EAE3D8] rounded" />
              </div>
            ))}
          </div>
        ) : displayedProducts.length > 0 ? (
          <div
            className={
              productStyle === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10"
                : "flex flex-col gap-6"
            }
          >
            {displayedProducts.map((item) =>
              productStyle === "grid" ? (
                <SingleGridItem item={item} key={item.id} />
              ) : (
                <SingleListItem item={item} key={item.id} />
              )
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-[#DDD5C7] rounded-lg bg-[#F7F3EC]">
            <p className="font-cormorant italic text-2xl text-[#5A5248] mb-2">
              No artworks found in this collection
            </p>
            <p className="text-xs sm:text-sm text-[#786F64] mb-5">
              Explore our complete studio collection or message Sakshi for a custom commission.
            </p>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors"
            >
              View All Artworks
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default ShopPageComponent;
