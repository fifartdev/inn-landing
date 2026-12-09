import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Συχνές Ερωτήσεις | Inn Academy — Diploma in Hotel Management",
  description:
    "Απαντήσεις για το Diploma in Hotel Management: διάρκεια, κόστος, πιστοποιητικά παρακολούθησης προγράμματος από ACTA & Paris Education, masterclasses και επαγγελματικές προοπτικές.",
  alternates: {
    canonical: "https://www.innacademy.gr/faq",
    languages: {
      "el": "https://www.innacademy.gr/faq",
      "en": "https://www.innacademy.gr/faq",
      "fr": "https://www.innacademy.gr/faq",
      "x-default": "https://www.innacademy.gr/faq",
    },
  },
  openGraph: {
    title: "Συχνές Ερωτήσεις | Inn Academy — Diploma in Hotel Management",
    description:
      "Απαντήσεις για το Diploma in Hotel Management: διάρκεια, κόστος, πιστοποιητικά παρακολούθησης προγράμματος από ACTA & Paris Education, masterclasses και επαγγελματικές προοπτικές.",
    url: "https://www.innacademy.gr/faq",
    type: "website",
    images: [{ url: "/innacademyfeatured.jpg", width: 1200, height: 627, alt: "Inn Academy — Diploma in Hotel Management" }],
  },
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
