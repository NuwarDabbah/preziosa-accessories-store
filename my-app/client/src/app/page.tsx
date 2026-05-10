import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Categories from "@/components/categories";
import Footer from "@/components/footer";
import React from "react";
import BrandStory from "@/components/BrandStory";
import ContactUs from "@/components/ContactUs";
import Reviews from "@/components/reviews";

function Home() {
  return (
    <main>
      <Hero />
      <Categories />
      <BrandStory />
      <Reviews />
      <ContactUs />
      

    </main>
  );
}
export default Home;
