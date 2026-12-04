"use client";

import React, { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { Mail, CheckCircle2, ShieldCheck, PackageCheck, ShoppingBag } from "lucide-react";
import { getProductFromId } from "../../../../../../app/actions/product-actions";
import { Product } from "../../../../../../app/models/product";
import { WebData } from "../../../../../../data/web-data";
import { extractArtworkMeta, formatINR } from "../../../../../../lib/artwork-utils";
import { useBag } from "../../../../../../components/BagProvider";

const ProductPage = ({ params }: { params: Promise<{ productId: string }> }) => {
  const { productId } = use(params);
  const router = useRouter();
  const { addItem } = useBag();
  const [product, setProduct] = useState<Product | null>(null);
  const [activePreview, setActivePreview] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (productId) {
      getProductFromId(productId)
        .then((_products) => {
          if (active) setProduct(_products[0] || null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
    }
    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20 px-4 sm:px-8">
        <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/5] bg-[#EFE9DF] rounded-sm" />
          <div className="lg:col-span-6 space-y-4 pt-6">
            <div className="h-4 w-40 bg-[#EAE3D8] rounded" />
            <div className="h-10 w-3/4 bg-[#EAE3D8] rounded" />
            <div className="h-4 w-1/2 bg-[#EFE9DF] rounded" />
            <div className="h-24 w-full bg-[#EFE9DF] rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-[70vh] bg-[#FAF8F5] pt-32 pb-20 px-4 flex flex-col items-center justify-center text-center">
        <h1 className="font-cormorant text-3xl sm:text-4xl text-[#141413] mb-3">Artwork Not Found</h1>
        <p className="text-sm text-[#6B6256] mb-6 max-w-md">
          This piece may have moved to a private collection or is no longer listed.
        </p>
        <Link
          href="/shop"
          className="px-6 py-2.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs font-medium hover:bg-[#7E4D32] transition-colors"
        >
          Return to Gallery Collection
        </Link>
      </main>
    );
  }

  const meta = extractArtworkMeta(product);
  const whatsappInquiryUrl = `${WebData.whatsappLink}?text=${encodeURIComponent(
    `Hi Sakshi! I would like to inquire about acquiring "${product.name}" (${meta.summaryLine}) listed at ${formatINR(
      product.price
    )} on The Saar Studio.`
  )}`;
  const emailInquiryUrl = `${WebData.emailLink}?subject=${encodeURIComponent(
    `Artwork Inquiry: ${product.name} — The Saar Studio`
  )}&body=${encodeURIComponent(
    `Hi Sakshi,\n\nI am interested in "${product.name}" (${meta.summaryLine}) listed at ${formatINR(
      product.price
    )}. Could you please share availability and shipping details?\n`
  )}`;

  return (
    <main className="min-h-[75vh] bg-[#FAF8F5] pt-28 sm:pt-32 pb-20">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-8 xl:px-0">
        {/* Back Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#786F64] hover:text-[#9E6240] font-medium transition-colors"
          >
            ← Back to The Gallery Collection
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Museum Artwork Display */}
          <div className="lg:col-span-6">
            <div className="flex flex-col-reverse sm:flex-row gap-4">
              {product.imageUrls && product.imageUrls.length > 1 && (
                <div className="flex sm:flex-col gap-3">
                  {product.imageUrls.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setActivePreview(idx)}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-sm overflow-hidden border bg-[#F2ECE1] transition-all ${
                        activePreview === idx
                          ? "border-[#9E6240] ring-1 ring-[#9E6240]"
                          : "border-[#E6E0D6] hover:border-[#9E6240]/60"
                      }`}
                    >
                      <Image src={img} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="relative flex-1 aspect-[4/5] rounded-sm overflow-hidden bg-[#F2ECE1] border border-[#E6E0D6]">
                {product.imageUrls?.[activePreview] ? (
                  <Image
                    src={product.imageUrls[activePreview]}
                    alt={product.name}
                    fill
                    priority
                    className="object-cover object-center"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-cormorant italic text-[#8C8275]">
                    Artwork Preview
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Exhibition Details & Collector Inquiry */}
          <div className="lg:col-span-6 text-left">
            <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-[#9E6240] font-semibold mb-2">
              {meta.editionLabel}
            </span>

            <h1 className="font-cormorant font-normal text-4xl sm:text-5xl text-[#141413] tracking-tight leading-tight mb-2">
              {product.name}
            </h1>

            <p className="text-xs sm:text-sm text-[#6B6256] mb-6">
              By Sakshi Tiwari • {meta.summaryLine}
            </p>

            {/* INR Pricing */}
            <div className="pb-6 mb-6 border-b border-[#E6E0D6] flex items-baseline gap-3">
              <span className="font-cormorant font-semibold text-3xl text-[#141413]">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <span className="text-sm text-[#8C8275] line-through">{formatINR(product.mrp)}</span>
              )}
              <span className="ml-auto text-xs font-medium text-[#5A5248] bg-[#EFE9DF] px-3 py-1 rounded-full">
                {product.inStock ? "Available for Acquisition" : "Private Collection"}
              </span>
            </div>

            {/* Artist Note / Description */}
            <div className="mb-8">
              <h2 className="text-xs uppercase tracking-[0.18em] text-[#786F64] font-semibold mb-2">
                Curator’s Note
              </h2>
              <p className="text-sm text-[#3D3730] leading-relaxed">
                {product.description ||
                  "Handcrafted by Sakshi Tiwari at The Saar Studio with archival pigments and museum-grade materials."}
              </p>
            </div>

            {/* Artwork Specifications Plaque */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-[#F5F1EA] border border-[#E6E0D6] mb-8 text-xs">
              <div>
                <span className="block text-[#786F64] uppercase tracking-wider text-[10px] mb-0.5">Medium</span>
                <span className="font-medium text-[#141413]">{meta.medium}</span>
              </div>
              <div>
                <span className="block text-[#786F64] uppercase tracking-wider text-[10px] mb-0.5">Dimensions</span>
                <span className="font-medium text-[#141413]">{meta.dimensions || "Studio Standard"}</span>
              </div>
              <div>
                <span className="block text-[#786F64] uppercase tracking-wider text-[10px] mb-0.5">Collection</span>
                <span className="font-medium text-[#141413]">
                  {product.parentCategories?.[0]?.name || "The Saar Studio"}
                </span>
              </div>
              <div>
                <span className="block text-[#786F64] uppercase tracking-wider text-[10px] mb-0.5">Authenticity</span>
                <span className="font-medium text-[#141413]">Hand-Signed by Artist</span>
              </div>
            </div>

            {/* Direct Collector Acquisition CTAs */}
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    addItem(
                      {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        imageUrl: product.imageUrls?.[0],
                        mediumSummary: meta.summaryLine,
                      },
                      false
                    );
                    router.push("/checkout");
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#9E6240] text-[#FAF8F5] text-xs sm:text-sm font-medium hover:bg-[#7E4D32] transition-colors shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>Order via Email</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    addItem(
                      {
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        imageUrl: product.imageUrls?.[0],
                        mediumSummary: meta.summaryLine,
                      },
                      true
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#C8C0B4] bg-white text-[#141413] text-xs sm:text-sm font-medium hover:bg-[#141413] hover:text-[#FAF8F5] hover:border-[#141413] transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#5A5248] hover:text-[#9E6240] font-medium transition-colors"
                >
                  <FaWhatsapp className="text-sm text-[#25D366]" />
                  <span>Ask Sakshi on WhatsApp</span>
                </a>
                <span className="text-[#CFC7B9]">•</span>
                <a
                  href={emailInquiryUrl}
                  className="text-[#5A5248] hover:text-[#9E6240] font-medium transition-colors"
                >
                  Direct Email Inquiry
                </a>
              </div>
            </div>

            {/* Collector Assurance Footer */}
            <div className="pt-6 border-t border-[#E6E0D6] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#5A5248]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9E6240] flex-shrink-0" />
                <span>Signed Certificate included</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9E6240] flex-shrink-0" />
                <span>Archival pigment guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#9E6240] flex-shrink-0" />
                <span>Safe pan-India packaging</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProductPage;
