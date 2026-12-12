import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-gold focus:p-2 focus:text-ink">Skip to content</a>
      <Navbar />
      <main id="main" className="mx-auto min-h-[70vh] max-w-7xl px-4 sm:px-8"><Outlet /></main>
      <Footer />
    </>
  );
}
