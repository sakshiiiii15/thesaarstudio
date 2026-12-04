"use client";

import { useEffect, useState } from "react";
import { Category } from "../../../app/models/category";
import getCategories from "../../../app/actions/category-actions";
import SingleItem from "./SingleItem";

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let active = true;
    getCategories().then((_categories) => {
      if (active) setCategories(_categories.slice(0, 3));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5] border-b border-[#E6E0D6]">
      <div className="max-w-[980px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Centered Editorial Heading (Screenshot 1) */}
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-cormorant font-normal text-3xl sm:text-4xl text-[#141413] tracking-tight">
            Curated Collections
          </h2>
          <p className="text-xs sm:text-sm text-[#6B6256] mt-2 font-normal">
            Explore one-of-a-kind canvases, archival editions, and tactile studio studies.
          </p>
        </div>

        {/* 3-Column Centered Showcase Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((item) => (
            <SingleItem item={item} key={item.id} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
