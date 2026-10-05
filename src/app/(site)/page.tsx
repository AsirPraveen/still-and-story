import { categories, blockedDates } from "@/content/site";
import { getContent } from "@/lib/content";
import Hero from "@/components/sections/Hero";
import Statement from "@/components/sections/Statement";
import SelectedWork from "@/components/sections/SelectedWork";
import Stories from "@/components/sections/Stories";
import Films from "@/components/sections/Films";
import ContactSheet from "@/components/sections/ContactSheet";
import About from "@/components/sections/About";
import Testimonials from "@/components/sections/Testimonials";
import Services from "@/components/sections/Services";
import Enquire from "@/components/sections/Enquire";
import Footer from "@/components/Footer";

export default async function Home() {
  const { settings, albums, films, testimonials, services } = await getContent();
  const featured = albums.filter((a) => a.featured);
  const lead = featured.length ? featured : albums;
  return (
    <>
      <Hero settings={settings} />
      <Statement text={settings.statement} />
      {lead.length > 0 && <SelectedWork albums={lead} />}
      {lead.length > 0 && <Stories albums={lead.slice(0, 3)} />}
      {films.length > 0 && <Films films={films} />}
      {albums.length > 0 && <ContactSheet albums={albums} categories={categories} />}
      <About settings={settings} />
      {testimonials.length > 0 && <Testimonials items={testimonials} reviews={settings.reviews} />}
      {services.length > 0 && <Services services={services} />}
      <Enquire settings={settings} services={services} fallbackBlocked={blockedDates} />
      <Footer settings={settings} />
    </>
  );
}
