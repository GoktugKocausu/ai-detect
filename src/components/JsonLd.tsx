export function JsonLd() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AI mi Gerçek mi?",
    url: "https://aimigercekmi.com",
    description:
      "Görselin AI tarafından mı üretildiğini yoksa gerçek mi olduğunu tahmin et! 350+ görsel, 5 kategori, günlük bulmaca.",
    applicationCategory: "GameApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "TRY",
    },
    inLanguage: "tr",
    author: {
      "@type": "Organization",
      name: "aimigercekmi.com",
      url: "https://aimigercekmi.com",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
