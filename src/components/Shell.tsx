import Script from "next/script";
import Header from "./Header";
import Footer from "./Footer";
import Tracker from "./Tracker";
import ConsentBanner from "./ConsentBanner";
import Icon from "./Icon";
import { publicSettings } from "@/lib/public";
import { SiteProvider } from "./SiteContext";
import { getPublished } from "@/lib/site-doc";
import { links, type Lang } from "@/lib/site";
import type { Dict } from "@/lib/content";

export default async function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const doc = await getPublished();
  const s = doc.settings, t = s.tracking, c = doc.texts[lang] as Dict, L = links(s, lang);
  const consentDefault = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.__rkGtm=${t.gtm ? "true" : "false"};
var c=localStorage.getItem('rk_consent')==='granted'?'granted':'denied';
gtag('consent','default',{ad_storage:c,analytics_storage:c,ad_user_data:c,ad_personalization:c,wait_for_update:500});gtag('set','url_passthrough',true);`;
  const gtagIds = [t.ga4, t.adsId].filter(Boolean);
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0b2545" />
        {t.gsc && <meta name="google-site-verification" content={t.gsc} />}
      </head>
      <body className="font-sans antialiased">
        <Script id="rk-consent-default" strategy="afterInteractive">{consentDefault}</Script>
        {t.gtm && <Script id="rk-gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${t.gtm}');`}</Script>}
        {t.metaPixel && <Script id="rk-meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('consent',localStorage.getItem('rk_consent')==='granted'?'grant':'revoke');fbq('init','${t.metaPixel}');fbq('track','PageView');`}</Script>}
        {t.gtm && <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${t.gtm}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="gtm" /></noscript>}
        {!t.gtm && gtagIds.length > 0 && <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagIds[0]}`} strategy="afterInteractive" />
          <Script id="gtag-cfg" strategy="afterInteractive">{`gtag('js',new Date());${gtagIds.map((i) => `gtag('config','${i}');`).join("")}`}</Script>
        </>}
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-white focus:p-3">Skip to content</a>
        <SiteProvider value={{ lang, c, s: publicSettings(s) }}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <a href={L.wa()} data-track="floating" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#127a37] text-white shadow-xl transition-all duration-250 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:scale-105 hover:bg-[#0e602b] hover:shadow-2xl active:scale-95 md:bottom-6">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.2-.7-2.700-1.100-4.400-3.800-4.500-4-.1-.2-1.100-1.400-1.100-2.700 0-1.300.7-1.900.9-2.200.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.1.5.1.6-.1l.9-1.100c.2-.3.4-.2.6-.1l1.900.9c.3.1.5.2.5.3.1.2.1.8-.1 1.300Z" /></svg>
          </a>
          <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-2 bg-white p-2 shadow-[0_-4px_12px_rgba(0,0,0,.15)] md:hidden">
            <a href={L.tel} data-track="sticky" className="btn btn-orange gap-1.5"><Icon name="phone" size={18} />{c.cta.sticky}</a>
            <a href={L.wa()} data-track="sticky" target="_blank" rel="noopener noreferrer" className="btn btn-wa gap-1.5"><Icon name="chat" size={18} />{c.cta.stickyWa}</a>
          </div>
          <ConsentBanner />
        </SiteProvider>
        <Tracker />
      </body>
    </html>
  );
}
