import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { getLocale } from "@/lib/locale.server";
import { SITE_URL, SITE_NAME, TWITTER_HANDLE } from "@/lib/seo";
import { sanityClient, isSanityConfigured, toSanityLocale } from "@/lib/sanity";
import { siteSettingsQuery, type SanitySiteSettings } from "@/lib/sanity.queries";
import { urlFor } from "@/sanity/lib/image";
import CookieBanner from "@/components/CookieBanner";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const sanityLocale = toSanityLocale(locale);
  const siteSettings: SanitySiteSettings | null = isSanityConfigured
    ? await sanityClient.fetch<SanitySiteSettings | null>(siteSettingsQuery, { locale: sanityLocale })
    : null;

  const ogImageUrl = siteSettings?.ogImage
    ? urlFor(siteSettings.ogImage).width(1200).height(630).fit("crop").url()
    : "/opengraph-image.png";

  const ogAlt = `${SITE_NAME} — AI-Powered Digital Health & Wellness Platform`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} — AI-Powered Digital Health & Wellness Platform`,
      // Page titles already include the brand, so no suffix is added here (avoids "| MixCare Health | MixCare Health").
      template: "%s",
    },
    description:
      "MixCare Health is an AI-powered digital health and wellness platform for insurers, enterprises, and SMBs across Hong Kong, Macau, and Singapore. Self-funded outpatient, FSA, wellness marketplace and more.",
    keywords: [
      "digital health platform",
      "employee wellness",
      "flexible spending account",
      "self-funded outpatient",
      "wellness marketplace",
      "corporate benefits",
      "health insurance Hong Kong",
      "Singapore health benefits",
      "FSA wallet",
      "MixCare Health",
    ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: `${SITE_NAME} — AI-Powered Digital Health & Wellness Platform`,
      description:
        "Transform your employee health benefits with MixCare Health. AI-powered platform for insurers, enterprises, and SMBs across Asia-Pacific.",
      locale: "en_HK",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: `${SITE_NAME} — AI-Powered Digital Health & Wellness Platform`,
      description:
        "Transform your employee health benefits with MixCare Health. AI-powered platform for insurers, enterprises, and SMBs across Asia-Pacific.",
      images: [ogImageUrl],
    },
    verification: {
      // Add your Google Search Console & Bing Webmaster verification tokens here
    },
  };
}

// BCP 47 language tags for <html lang>: the zh-hk site is Traditional Chinese for Hong Kong
const HTML_LANG: Record<string, string> = { en: "en", "zh-TW": "zh-HK", "zh-CN": "zh-Hans" }; // matches the hreflang codes in seo.ts

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const sanityLocale = toSanityLocale(locale);
  const siteSettings: SanitySiteSettings | null = isSanityConfigured
    ? await sanityClient.fetch<SanitySiteSettings | null>(siteSettingsQuery, { locale: sanityLocale })
    : null;

  return (
    <html lang={HTML_LANG[locale] ?? "en"} className="light">
      <body className={inter.className}>
        {/* Google Tag Manager (noscript) — immediately after <body> */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5P4PQ8CV"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Providers initialLocale={locale} siteSettings={siteSettings}>
          {children}
          <CookieBanner />
        </Providers>
        {/* LinkedIn Insight Tag noscript pixel */}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img height="1" width="1" style={{ display: "none" }} alt="" src="https://px.ads.linkedin.com/collect/?pid=9277724&fmt=gif" />
        </noscript>
        {/* Google Tag Manager */}
        <Script id="gtm-head" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5P4PQ8CV');`}
        </Script>
        {/* Google tag (gtag.js) — lazyOnload defers until page is idle */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-R6W6RRTH7X"
          strategy="lazyOnload"
        />
        <Script id="gtag-init" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-R6W6RRTH7X');
          `}
        </Script>
        {/* LinkedIn Insight Tag */}
        <Script id="linkedin-insight-init" strategy="lazyOnload">
          {`
            _linkedin_partner_id = "9277724";
            window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
            window._linkedin_data_partner_ids.push(_linkedin_partner_id);
          `}
        </Script>
        <Script id="linkedin-insight-loader" strategy="lazyOnload">
          {`
            (function(l) {
              if (!l){ window.lintrk = function(a,b){ window.lintrk.q.push([a,b]) };
              window.lintrk.q=[] }
              var s = document.getElementsByTagName("script")[0];
              var b = document.createElement("script");
              b.type = "text/javascript"; b.async = true;
              b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
              s.parentNode.insertBefore(b, s);
            })(window.lintrk);
          `}
        </Script>
      </body>
    </html>
  );
}
