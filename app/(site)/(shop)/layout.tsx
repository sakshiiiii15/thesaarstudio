"use client";
import Footer from "../../../components/Footer";
import ScrollToTop from "../../../components/ScrollToTop";
import Header from "../../../components/Header";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <ScrollToTop />
      <Footer />
    </>
  );
}
