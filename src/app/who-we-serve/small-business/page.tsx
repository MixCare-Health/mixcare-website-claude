import AppNavbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AudiencePageTemplate from "@/components/shared/AudiencePageTemplate";
import { Store } from "lucide-react";
import type { Metadata } from "next";
import { getLocale } from "@/lib/locale.server";
import { getTranslations } from "@/translations";
import { localePath } from "@/lib/locale";
import { buildAlternates, ogImage, SITE_NAME } from "@/lib/seo";
import { JsonLd, webPageSchema, breadcrumbSchema } from "@/components/seo/JsonLd";
import { sanityClient, isSanityConfigured, toSanityLocale } from "@/lib/sanity";
import { audiencePageByIdQuery, type SanityAudiencePage } from "@/lib/sanity.queries";
import { solutionHref } from "@/lib/solutionHref";
import { localizedAlternates } from "@/lib/seo.server";

export const revalidate = 60;

const { canonical, languages } = buildAlternates("/who-we-serve/small-business");

export async function generateMetadata(): Promise<Metadata> {
  const { canonical, languages } = await localizedAlternates("/who-we-serve/small-business");
  const locale = await getLocale();
  const t = getTranslations(locale);
  const p = t.whoWeServe.smallBusiness;
  const title = `${p.headline} ${p.headlineHighlight} | MixCare Health`;
  const description = p.sub;
  return {
    title,
    description,
    keywords: [
      "SMB employee benefits", "small business health benefits Hong Kong",
      "affordable employee wellness", "SMB wellness platform", "small business FSA",
      "employee benefits setup minutes", "startup health benefits", "MixCare SMB",
      "small business benefits Singapore",
    ],
    alternates: { canonical, languages },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      images: ogImage("MixCare for Small Businesses"),
    },
    twitter: {
      title,
      description,
      images: ["/opengraph-image.png"],
    },
  };
}

const featuredHrefs = [
  "/platform/flexible-spending-account",
  "/platform/wellness-marketplace",
  "/platform/flexible-benefits",
];

export default async function SmallBusinessPage() {
  const locale = await getLocale();
  const sanityLocale = toSanityLocale(locale);

  // Try Sanity first, fall back to translations
  let page: SanityAudiencePage | null = null;
  if (isSanityConfigured) {
    page = await sanityClient.fetch(audiencePageByIdQuery, { pageId: "small-business", locale: sanityLocale });
  }

  // Fallback to translations
  const t = getTranslations(locale);
  const p = t.whoWeServe.smallBusiness;
  const tmpl = t.whoWeServe.template;

  const badge = page?.badge ?? p.badge;
  const headline = page?.headline ?? p.headline;
  const headlineHighlight = page?.headlineHighlight ?? p.headlineHighlight;
  const sub = page?.sub ?? p.sub;
  const ctaLabel = page?.ctaLabel ?? p.cta;
  const challenges = page?.challenges ?? p.challenges.map((c) => ({ icon: "", title: c.title, desc: c.desc }));
  const solutions = page
    ? (page.solutions ?? []).map((s) => ({ challenge: s.desc, solution: s.title }))
    : p.solutions;
  const featuredSolutions = page?.featuredSolutions ?? p.featuredSolutions.map((s, i) => ({ label: s.label, desc: s.desc, href: solutionHref(s.label, i, featuredHrefs) }));
  const metrics = page?.metrics ?? p.metrics.map((m) => ({ value: m.value, label: m.label }));

  return (
    <main>
      <JsonLd data={[
        webPageSchema("SMB Health Benefits & Wellness — Setup in Minutes", "Affordable, high-impact employee benefits for small businesses. Setup in minutes, no HR team required.", "/who-we-serve/small-business"),
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Who We Serve", path: "/who-we-serve/insurers" }, { name: "Small Business", path: "/who-we-serve/small-business" }]),
      ]} />
      <AppNavbar />
      <AudiencePageTemplate
        badge={badge}
        badgeIcon={Store}
        headline={headline}
        headlineHighlight={undefined}
        subheadline={sub}
        accentColor={page?.accentColor ?? "#f97316"}
        bgGradient={page?.bgGradient ?? "linear-gradient(135deg, #f0fdfa 0%, #eff6ff 50%, #fff7ed 100%)"}
        ctaLabel={ctaLabel}
        ctaHref={localePath(locale, "/start-now")}
        secondaryCtaLabel={p.secondaryCta}
        secondaryCtaHref={"https://meetings-na2.hubspot.com/alex-wong9/mixcare-exploration-meeting-"}
        challenges={challenges}
        solutions={solutions}
        featuredSolutions={featuredSolutions.map((s, i) => ({
          label: s.label,
          desc: s.desc,
          href: s.href ? localePath(locale, s.href) : localePath(locale, solutionHref(s.label, i, featuredHrefs)),
        }))}
        metrics={metrics}
        testimonialQuote={page?.testimonial.quote ?? p.testimonial.quote}
        testimonialName={page?.testimonial.name ?? p.testimonial.name}
        testimonialTitle={page?.testimonial.title ?? p.testimonial.title}
        testimonialCompany={page?.testimonial.company ?? p.testimonial.company}
        challengesHeadline={tmpl.challengesHeadline}
        challengesSub={tmpl.challengesSub}
        solutionsHeadline={tmpl.solutionsHeadline}
        featuredHeadline={tmpl.featuredHeadline}
        featuredSub={tmpl.featuredSub}
        ctaHeadline={tmpl.ctaHeadline}
        ctaSub={tmpl.ctaSub}
        hideSolutions={true}
        hideTestimonial={true}
        hideHeroCtaButton={true}
        hideMetrics={true}
        featuredSectionBg="white"
        hideBottomCtaButton={true}
      />
      <Footer />
    </main>
  );
}
