"use client";

import ShopPageComponent from "../../../../../../components/ShopPage";
import { use } from "react";

const ShopPage = ({ params }: { params: Promise<{ searchQuery: string }> }) => {
  const { searchQuery } = use(params);
  return (
    <main className="pt-20 sm:pt-24 bg-[#FAF8F5]">
      <ShopPageComponent searchQuery={searchQuery} />
    </main>
  );
};

export default ShopPage;
