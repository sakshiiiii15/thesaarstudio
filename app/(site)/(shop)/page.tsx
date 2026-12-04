"use client";

import HomeHeroCarousel from "../../../components/home/hero-carousel/page";
import Categories from "../../../components/home/Categories";
import BestSeller from "../../../components/home/BestSeller";
import AtelierProcess from "../../../components/home/AtelierProcess";
import AtelierJournal from "../../../components/home/AtelierJournal";

const HomePage = () => {
  return (
    <main className="flex flex-col bg-[#FAF8F5]">
      <HomeHeroCarousel />
      <Categories />
      <BestSeller />
      <AtelierProcess />
      <AtelierJournal />
    </main>
  );
};

export default HomePage;
