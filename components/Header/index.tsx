"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { menuData } from "./menuData";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Search, X, Menu, User, ShoppingBag } from "lucide-react";
import { useBag } from "../BagProvider";

const Header = () => {
  const { data: session } = useSession();
  const { totalCount, setDrawerOpen } = useBag();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleStickyMenu = () => {
      setStickyMenu(window.scrollY >= 24);
    };

    window.addEventListener("scroll", handleStickyMenu, { passive: true });
    return () => window.removeEventListener("scroll", handleStickyMenu);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/shop/search/${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      className={`fixed left-0 top-0 w-full z-9999 bg-[#FAF8F5]/95 backdrop-blur-md transition-all duration-300 border-b border-[#E6E0D6] ${
        stickyMenu ? "shadow-[0_4px_24px_-12px_rgba(20,20,19,0.12)]" : ""
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 xl:px-0">
        <div
          className={`flex items-center justify-between gap-4 transition-all duration-200 ${
            stickyMenu ? "py-3.5" : "py-5"
          }`}
        >
          {/* Editorial Serif Brand Mark */}
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 flex-shrink-0"
            aria-label="The Saar Studio Home"
          >
            <span className="font-cormorant font-semibold text-2xl sm:text-[27px] tracking-tight text-[#141413] leading-none">
              The Saar Studio
            </span>
            {/* Minimalist Terracotta Palette & Leaf Studio Emblem */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-[#9E6240] -mt-2 transition-transform duration-300 group-hover:rotate-6"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" fill="#9E6240" fillOpacity="0.18" stroke="#9E6240" strokeWidth="1.2" />
              <path
                d="M15.5 7.5C12.8 7.8 10.4 9.7 9.4 12.6C8.8 14.3 8.9 15.8 9.2 16.5C10.1 16.5 11.7 16.2 13.2 15.2C15.5 13.7 16.4 10.8 15.5 7.5Z"
                fill="#9E6240"
                fillOpacity="0.72"
              />
              <path d="M8.5 16.8L14.2 10.2" stroke="#FAF8F5" strokeWidth="1.1" strokeLinecap="round" />
            </svg>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
            <ul className="flex items-center gap-7 xl:gap-9">
              {menuData.map((menuItem) => (
                <li key={menuItem.id}>
                  <Link
                    href={menuItem.path}
                    target={menuItem.newTab ? "_blank" : undefined}
                    rel={menuItem.newTab ? "noopener noreferrer" : undefined}
                    className="relative py-1 text-[13px] font-medium text-[#2A2622] hover:text-[#9E6240] transition-colors duration-200 tracking-wide after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#9E6240] hover:after:w-full after:transition-all after:duration-300"
                  >
                    {menuItem.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Quiet Utility Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? "Close gallery search" : "Search artworks"}
              className="w-9 h-9 rounded-full border border-transparent hover:border-[#E6E0D6] hover:bg-white flex items-center justify-center text-[#3D3730] hover:text-[#9E6240] transition-all duration-200"
            >
              {searchOpen ? <X className="w-4 h-4" strokeWidth={1.6} /> : <Search className="w-4 h-4" strokeWidth={1.6} />}
            </button>

            <Link
              href={session?.user ? ((session.user as { isAdmin?: boolean }).isAdmin ? "/dashboard" : "/account") : "/sign-in"}
              aria-label={session?.user ? "Collector account" : "Collector sign in"}
              title={session?.user ? session.user.name || "My Account" : "Collector Sign In"}
              className="w-9 h-9 rounded-full border border-transparent hover:border-[#E6E0D6] hover:bg-white flex items-center justify-center text-[#3D3730] hover:text-[#9E6240] transition-all duration-200"
            >
              <User className="w-4 h-4" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open collector bag"
              title="Collector Bag"
              className="relative w-9 h-9 rounded-full border border-transparent hover:border-[#E6E0D6] hover:bg-white flex items-center justify-center text-[#3D3730] hover:text-[#9E6240] transition-all duration-200"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#9E6240] text-[#FAF8F5] text-[10px] font-semibold flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNavigationOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 rounded-full border border-[#E6E0D6] bg-white flex items-center justify-center text-[#141413] hover:text-[#9E6240] transition-colors"
            >
              {navigationOpen ? <X className="w-4 h-4" strokeWidth={1.6} /> : <Menu className="w-4 h-4" strokeWidth={1.6} />}
            </button>
          </div>
        </div>

        {/* Expandable Search Drawer */}
        {searchOpen && (
          <div className="pb-4 pt-1 border-t border-[#ECE6DC]">
            <form onSubmit={handleSearchSubmit} className="max-w-lg ml-auto flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8C8275] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.6} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by artwork title, medium, or collection..."
                  autoFocus
                  className="w-full rounded-full bg-white border border-[#DDD5C7] py-2 pl-10 pr-4 text-xs sm:text-sm text-[#141413] placeholder-[#8C8275] outline-none focus:border-[#9E6240] transition-colors"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#141413] text-[#FAF8F5] text-xs font-medium tracking-wider uppercase hover:bg-[#9E6240] transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {navigationOpen && (
          <nav className="lg:hidden pb-5 pt-3 border-t border-[#ECE6DC]" aria-label="Mobile navigation">
            <ul className="flex flex-col gap-3">
              {menuData.map((menuItem) => (
                <li key={menuItem.id}>
                  <Link
                    href={menuItem.path}
                    target={menuItem.newTab ? "_blank" : undefined}
                    rel={menuItem.newTab ? "noopener noreferrer" : undefined}
                    onClick={() => setNavigationOpen(false)}
                    className="block py-1.5 text-sm font-medium text-[#141413] hover:text-[#9E6240] transition-colors"
                  >
                    {menuItem.title}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-[#ECE6DC]">
                <Link
                  href="/shop"
                  onClick={() => setNavigationOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-[#9E6240]"
                >
                  View Complete Gallery →
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
