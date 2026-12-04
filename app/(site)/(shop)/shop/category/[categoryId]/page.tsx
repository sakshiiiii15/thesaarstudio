"use client";

import ShopPageComponent from "../../../../../../components/ShopPage";
import { use } from "react";

const ShopPage = ({ params }: { params: Promise<{ categoryId: string }> }) => {
  const { categoryId } = use(params);
  return (
    <main className="pt-20 sm:pt-24 bg-[#FAF8F5]">
      <ShopPageComponent categoryId={categoryId} />
    </main>
  );
};

export default ShopPage;
