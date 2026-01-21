import React from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}
