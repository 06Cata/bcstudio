// Google tracking — port of the Hono version's analytics helpers, as React.
// All IDs are empty by default; tags only render when filled in admin
// Settings → Google 追蹤. No LLM, no API key.
import React from "react";

const cleanId = (s = "") => String(s).replace(/[^A-Za-z0-9\-_]/g, "").slice(0, 64);

export function TrackingHead({ analytics }: { analytics?: any }) {
  const a = analytics || {};
  const ga4 = cleanId(a.ga4Id), gtm = cleanId(a.gtmId), ads = cleanId(a.googleAdsId), sc = cleanId(a.searchConsoleVerification);
  const first = ga4 || ads;
  return (
    <>
      {sc ? <meta name="google-site-verification" content={sc} /> : null}
      {gtm ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`,
          }}
        />
      ) : null}
      {first ? (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${first}`} />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${ga4 ? `gtag('config','${ga4}');` : ""}${ads ? `gtag('config','${ads}');` : ""}`,
            }}
          />
        </>
      ) : null}
    </>
  );
}

export function TrackingBody({ analytics }: { analytics?: any }) {
  const gtm = cleanId(analytics?.gtmId || "");
  if (!gtm) return null;
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
    </noscript>
  );
}

export function AdsConversion({ analytics }: { analytics?: any }) {
  const ads = cleanId(analytics?.googleAdsId || ""), label = cleanId(analytics?.googleAdsConversionLabel || "");
  if (!ads || !label) return null;
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('event','conversion',{'send_to':'${ads}/${label}'});`,
      }}
    />
  );
}
