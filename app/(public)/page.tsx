import HeroSection from "../component/ui/heroSection";
import ExperienceSections from "../component/ui/experienceSections";
import DestinationInspiration from "../component/ui/destinationInspiration";
import ChooseUs from "../component/ui/chooseUs";
import ReviewsSection from "../component/ui/ReviewsSection";
import GallerySection from "../component/ui/gallerySection";
import ArticleSection from "../component/ui/articleSection";
import FinalCta from "../component/ui/finalCta";

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: "Mount Bromo Trip",
    description:
      "Cinematic Mount Bromo sunrise tours, 4WD Land Cruiser jeep expeditions across the Sea of Sand, Savanna Teletubbies, and Madakaripura Waterfall in East Java.",
    areaServed: {
      "@type": "AdministrativeArea",
      name: "East Java, Indonesia",
    },
    touristDestinations: [
      "Mount Bromo Viewpoint",
      "Sea of Sand",
      "Savanna Teletubbies",
      "Whispering Sands",
      "Mount Penanjakan",
      "Madakaripura Waterfall",
      "Tengger Village",
    ].map((name) => ({ "@type": "TouristAttraction", name })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* 1. Cinematic Hero Section */}
      <HeroSection />

      {/* 2. Experience Highlights */}
      <ExperienceSections />

      {/* 3. Popular Destinations */}
      <DestinationInspiration />

      {/* 4. Why Choose Us */}
      <ChooseUs />

      {/* 5. Customer Reviews & Testimonials */}
      <ReviewsSection />

      {/* 6. Immersive Travel Gallery */}
      <GallerySection />

      {/* 7. Travel Blog Preview */}
      <ArticleSection />

      {/* 8. Full-width Adventure CTA */}
      <FinalCta />
    </>
  );
}
