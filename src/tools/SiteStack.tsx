import { useEffect, useMemo, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { downloadText } from "../lib/download";
import { Badge, Empty, Spinner, TextInput, useCopy } from "../ui/kit";
import { RefreshIcon, CopyIcon, DownloadIcon, ExportIcon } from "../ui/Icons";

/* ------------------------------------------------------------------ */
/* Detection model                                                     */
/* ------------------------------------------------------------------ */

interface Ev {
  source: "js" | "dom" | "meta" | "script" | "header" | "html" | "cookie" | "implied";
  detail: string;
  version?: string;
}

interface Detection {
  name: string;
  category: string;
  url: string;
  version?: string;
  evidence: Ev[];
  implied: boolean;
}

interface Ctx {
  headers: Record<string, string>;
  html: string;
}

interface Detector {
  name: string;
  category: string;
  url: string;
  detect: (c: Ctx) => Ev | Ev[] | null | false | undefined;
}

const w = window as unknown as Record<string, any>;

/* --- evidence helpers ------------------------------------------------ */

const js = (path: string, version?: string): Ev => ({ source: "js", detail: `window.${path}`, version });
const dom = (selector: string, version?: string): Ev | null =>
  document.querySelector(selector) ? { source: "dom", detail: selector, version } : null;
const meta = (sel: string, content?: RegExp): Ev | null => {
  const m = document.querySelector<HTMLMetaElement>(sel);
  return m && (!content || content.test(m.content)) ? { source: "meta", detail: sel } : null;
};
const script = (pattern: RegExp, label: string): Ev | null =>
  Array.from(document.scripts).some((s) => pattern.test(s.src))
    ? { source: "script", detail: label }
    : null;
const header = (c: Ctx, name: string, pattern?: RegExp): Ev | null => {
  const v = c.headers[name];
  return v && (!pattern || pattern.test(v)) ? { source: "header", detail: name } : null;
};
const html = (c: Ctx, pattern: RegExp): Ev | null =>
  pattern.test(c.html) ? { source: "html", detail: "html" } : null;
const cookie = (name: string): Ev | null =>
  document.cookie.split(";").some((x) => x.trim().startsWith(name + "="))
    ? { source: "cookie", detail: name }
    : null;
/** Any script/link/img/source URL on the page matching the pattern. */
const resource = (pattern: RegExp, label: string): Ev | null => {
  const nodes = document.querySelectorAll<HTMLElement>("script[src], link[href], img[src], source[src], iframe[src]");
  for (const n of Array.from(nodes)) {
    const u = n.getAttribute("src") ?? n.getAttribute("href") ?? "";
    if (pattern.test(u)) return { source: "script", detail: label };
  }
  return null;
};

/* --- detector registry ------------------------------------------------ */

const CAT = {
  jsFw: "JavaScript Frameworks",
  jsLib: "JavaScript Libraries",
  css: "UI Frameworks",
  analytics: "Analytics",
  cms: "CMS",
  ecom: "E-commerce",
  pay: "Payments",
  paas: "PaaS",
  cdn: "CDN",
  server: "Web Servers",
  lang: "Programming Languages",
  security: "Security",
  fonts: "Font Scripts",
  misc: "Miscellaneous",
} as const;

const DETECTORS: Detector[] = [
  /* JavaScript frameworks */
  { name: "React", category: CAT.jsFw, url: "https://react.dev", detect: (c) => {
      if (w.React?.version) return js("React", String(w.React.version));
      const hasFiber = (Array.from(document.querySelectorAll("*")).slice(0, 800) as any[]).some((el) =>
        Object.keys(el).some((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactContainer$")));
      if (hasFiber) return { source: "dom", detail: "__reactFiber$ props" };
      return dom("[data-reactroot], [data-react-helmet]") ?? html(c, /react-dom|__REACT_DEVTOOLS/);
    } },
  { name: "Next.js", category: CAT.jsFw, url: "https://nextjs.org", detect: (c) =>
      (w.__NEXT_DATA__ && js("__NEXT_DATA__", w.next?.version)) ||
      dom("#__next") || script(/\/_next\//, "/_next/ assets") || header(c, "x-nextjs-cache") || header(c, "x-powered-by", /next\.js/i) },
  { name: "Vue.js", category: CAT.jsFw, url: "https://vuejs.org", detect: () => {
      if (w.Vue?.version) return js("Vue", String(w.Vue.version));
      const hit = (Array.from(document.querySelectorAll("*")).slice(0, 800) as any[]).some((el) => el.__vue__ || el.__vue_app__);
      return hit ? { source: "dom", detail: "__vue__ instances" } : dom("[data-v-app]");
    } },
  { name: "Nuxt", category: CAT.jsFw, url: "https://nuxt.com", detect: () =>
      (w.__NUXT__ && js("__NUXT__")) || dom("#__nuxt") },
  { name: "Angular", category: CAT.jsFw, url: "https://angular.dev", detect: () => {
      const el = document.querySelector("[ng-version]");
      if (el) return { source: "dom", detail: "[ng-version]", version: el.getAttribute("ng-version") ?? undefined };
      return w.angular ? js("angular", w.angular?.version?.full) : null;
    } },
  { name: "Svelte", category: CAT.jsFw, url: "https://svelte.dev", detect: () => dom("[class*='svelte-']") },
  { name: "SvelteKit", category: CAT.jsFw, url: "https://kit.svelte.dev", detect: (c) =>
      dom("[data-sveltekit-preload-data], [data-sveltekit]") || html(c, /sveltekit/i) },
  { name: "Gatsby", category: CAT.jsFw, url: "https://www.gatsbyjs.com", detect: () => dom("#___gatsby") },
  { name: "Remix", category: CAT.jsFw, url: "https://remix.run", detect: () => (w.__remixContext ? js("__remixContext") : null) },
  { name: "Astro", category: CAT.jsFw, url: "https://astro.build", detect: () =>
      dom("astro-island, [data-astro-cid], astro-dev-toolbar") || meta('meta[name="generator"]', /astro/i) },
  { name: "Ember.js", category: CAT.jsFw, url: "https://emberjs.com", detect: () => (w.Ember ? js("Ember", w.Ember?.VERSION) : dom(".ember-view")) },
  { name: "Preact", category: CAT.jsFw, url: "https://preactjs.com", detect: () => (w.preact ? js("preact") : null) },
  { name: "SolidJS", category: CAT.jsFw, url: "https://www.solidjs.com", detect: (c) => html(c, /solid-js|_\$HY/) },
  { name: "Qwik", category: CAT.jsFw, url: "https://qwik.dev", detect: () => dom("[q\\:container]") },

  /* JavaScript libraries */
  { name: "jQuery", category: CAT.jsLib, url: "https://jquery.com", detect: () =>
      w.jQuery ? js("jQuery", w.jQuery?.fn?.jquery) : script(/jquery[.-]/i, "jquery script") },
  { name: "Alpine.js", category: CAT.jsLib, url: "https://alpinejs.dev", detect: () =>
      (w.Alpine && js("Alpine", w.Alpine?.version)) || dom("[x-data]") },
  { name: "htmx", category: CAT.jsLib, url: "https://htmx.org", detect: () =>
      (w.htmx && js("htmx", w.htmx?.version)) || dom("[hx-get], [hx-post]") },
  { name: "Lodash", category: CAT.jsLib, url: "https://lodash.com", detect: () => (w._?.VERSION ? js("_", String(w._.VERSION)) : null) },
  { name: "GSAP", category: CAT.jsLib, url: "https://gsap.com", detect: () => (w.gsap ? js("gsap", w.gsap?.version) : null) },
  { name: "Three.js", category: CAT.jsLib, url: "https://threejs.org", detect: () => (w.THREE ? js("THREE", w.THREE?.REVISION && `r${w.THREE.REVISION}`) : null) },
  { name: "D3.js", category: CAT.jsLib, url: "https://d3js.org", detect: () => (w.d3 ? js("d3", w.d3?.version) : null) },

  /* UI / CSS frameworks */
  { name: "Tailwind CSS", category: CAT.css, url: "https://tailwindcss.com", detect: () => {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules ?? []).slice(0, 60)) {
            if (rule.cssText.includes("--tw-")) return { source: "dom", detail: "--tw-* custom properties" };
          }
        } catch { /* cross-origin sheet */ }
      }
      return null;
    } },
  { name: "Bootstrap", category: CAT.css, url: "https://getbootstrap.com", detect: () =>
      (w.bootstrap && js("bootstrap")) || dom("[data-bs-toggle], [class*='col-md-']") || resource(/bootstrap(\.min)?\.(css|js)/i, "bootstrap asset") },
  { name: "Bulma", category: CAT.css, url: "https://bulma.io", detect: () => dom(".navbar-burger") || resource(/bulma(\.min)?\.css/i, "bulma.css") },
  { name: "Material UI", category: CAT.css, url: "https://mui.com", detect: () => dom("[class*='MuiBox-'], [class*='MuiButton-']") },
  { name: "Chakra UI", category: CAT.css, url: "https://chakra-ui.com", detect: () => dom("[class*='chakra-']") },
  { name: "Radix UI", category: CAT.css, url: "https://www.radix-ui.com", detect: () => dom("[data-radix-popper-content-wrapper], [data-radix-scroll-area-viewport]") },
  { name: "Font Awesome", category: CAT.fonts, url: "https://fontawesome.com", detect: () =>
      resource(/font-?awesome/i, "fontawesome asset") || dom(".fa, .fas, .fab, .fa-solid") },
  { name: "Google Fonts", category: CAT.fonts, url: "https://fonts.google.com", detect: () =>
      dom('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"]') },
  { name: "Adobe Fonts", category: CAT.fonts, url: "https://fonts.adobe.com", detect: () =>
      resource(/use\.typekit\.net/i, "use.typekit.net") },

  /* Analytics */
  { name: "Google Analytics", category: CAT.analytics, url: "https://analytics.google.com", detect: () =>
      script(/google-analytics\.com|googletagmanager\.com\/gtag/, "gtag.js") || (w.gtag && js("gtag")) || (w.ga && js("ga")) },
  { name: "Google Tag Manager", category: CAT.analytics, url: "https://tagmanager.google.com", detect: () =>
      script(/googletagmanager\.com\/gtm/, "gtm.js") || (w.google_tag_manager && js("google_tag_manager")) },
  { name: "Plausible", category: CAT.analytics, url: "https://plausible.io", detect: () =>
      script(/plausible\.io/, "plausible.io script") || (w.plausible && js("plausible")) },
  { name: "Fathom", category: CAT.analytics, url: "https://usefathom.com", detect: () =>
      (w.fathom && js("fathom")) || script(/usefathom\.com/, "usefathom.com script") },
  { name: "Hotjar", category: CAT.analytics, url: "https://www.hotjar.com", detect: () =>
      (w.hj && js("hj")) || script(/hotjar\.com/, "hotjar.com script") },
  { name: "Segment", category: CAT.analytics, url: "https://segment.com", detect: () =>
      script(/segment\.(com|io)/, "segment cdn") },
  { name: "Mixpanel", category: CAT.analytics, url: "https://mixpanel.com", detect: () => (w.mixpanel ? js("mixpanel") : null) },
  { name: "PostHog", category: CAT.analytics, url: "https://posthog.com", detect: () => (w.posthog ? js("posthog") : null) },
  { name: "Meta Pixel", category: CAT.analytics, url: "https://www.facebook.com/business", detect: () => (w.fbq ? js("fbq") : null) },
  { name: "Matomo", category: CAT.analytics, url: "https://matomo.org", detect: () =>
      (w._paq && js("_paq")) || script(/matomo\.js|piwik\.js/, "matomo.js") },
  { name: "Microsoft Clarity", category: CAT.analytics, url: "https://clarity.microsoft.com", detect: () =>
      (w.clarity && js("clarity")) || script(/clarity\.ms/, "clarity.ms script") },
  { name: "Amplitude", category: CAT.analytics, url: "https://amplitude.com", detect: () => (w.amplitude ? js("amplitude") : null) },
  { name: "Heap", category: CAT.analytics, url: "https://heap.io", detect: () => (w.heap?.track ? js("heap") : null) },
  { name: "Umami", category: CAT.analytics, url: "https://umami.is", detect: () => dom("script[data-website-id][src*='umami']") },

  /* CMS */
  { name: "WordPress", category: CAT.cms, url: "https://wordpress.org", detect: (c) => {
      const g = document.querySelector<HTMLMetaElement>('meta[name="generator"]');
      const v = /wordpress\s*([\d.]+)/i.exec(g?.content ?? "");
      if (v) return { source: "meta", detail: 'meta[name="generator"]', version: v[1] };
      return (w.wp && js("wp")) || resource(/\/wp-(content|includes)\//, "/wp-content/ assets") || html(c, /\/wp-json\//);
    } },
  { name: "Shopify", category: CAT.ecom, url: "https://www.shopify.com", detect: (c) =>
      (w.Shopify && js("Shopify")) || header(c, "x-shopify-stage") || resource(/cdn\.shopify\.com/, "cdn.shopify.com") },
  { name: "WooCommerce", category: CAT.ecom, url: "https://woocommerce.com", detect: () =>
      dom(".woocommerce, [class*='woocommerce-']") || resource(/\/plugins\/woocommerce\//, "woocommerce plugin assets") },
  { name: "Magento", category: CAT.ecom, url: "https://business.adobe.com/products/magento", detect: (c) =>
      html(c, /Magento|mage\/cookies/) || cookie("X-Magento-Vary") },
  { name: "Wix", category: CAT.cms, url: "https://www.wix.com", detect: () =>
      (w.wixBiSession && js("wixBiSession")) || meta('meta[name="generator"]', /wix/i) },
  { name: "Squarespace", category: CAT.cms, url: "https://www.squarespace.com", detect: () =>
      (w.Static?.SQUARESPACE_CONTEXT && js("Static.SQUARESPACE_CONTEXT")) },
  { name: "Webflow", category: CAT.cms, url: "https://webflow.com", detect: () =>
      (w.Webflow && js("Webflow")) || dom("html[data-wf-site]") },
  { name: "Drupal", category: CAT.cms, url: "https://www.drupal.org", detect: (c) =>
      (w.Drupal && js("Drupal")) || meta('meta[name="generator"]', /drupal/i) || header(c, "x-generator", /drupal/i) },
  { name: "Ghost", category: CAT.cms, url: "https://ghost.org", detect: () => meta('meta[name="generator"]', /ghost/i) },
  { name: "Framer", category: CAT.cms, url: "https://www.framer.com", detect: () =>
      meta('meta[name="generator"]', /framer/i) || dom("#__framer-badge-container") },
  { name: "Contentful", category: CAT.cms, url: "https://www.contentful.com", detect: () =>
      resource(/ctfassets\.net|cdn\.contentful\.com/, "ctfassets.net") },
  { name: "Sanity", category: CAT.cms, url: "https://www.sanity.io", detect: () => resource(/cdn\.sanity\.io/, "cdn.sanity.io") },
  { name: "Joomla", category: CAT.cms, url: "https://www.joomla.org", detect: () => meta('meta[name="generator"]', /joomla/i) },

  /* Payments */
  { name: "Stripe", category: CAT.pay, url: "https://stripe.com", detect: () =>
      (w.Stripe && js("Stripe")) || script(/js\.stripe\.com/, "js.stripe.com") },
  { name: "PayPal", category: CAT.pay, url: "https://www.paypal.com", detect: () =>
      (w.paypal && js("paypal")) || script(/paypal\.com\/sdk/, "paypal sdk") },
  { name: "Paddle", category: CAT.pay, url: "https://www.paddle.com", detect: () => (w.Paddle ? js("Paddle") : null) },
  { name: "Lemon Squeezy", category: CAT.pay, url: "https://www.lemonsqueezy.com", detect: () =>
      script(/lemonsqueezy\.com/, "lemonsqueezy script") },

  /* PaaS / hosting (mostly header-based) */
  { name: "Vercel", category: CAT.paas, url: "https://vercel.com", detect: (c) =>
      header(c, "x-vercel-id") || header(c, "x-vercel-cache") || header(c, "server", /^vercel$/i) || script(/_vercel\/insights/, "_vercel/insights") },
  { name: "Netlify", category: CAT.paas, url: "https://www.netlify.com", detect: (c) =>
      header(c, "x-nf-request-id") || header(c, "server", /netlify/i) },
  { name: "GitHub Pages", category: CAT.paas, url: "https://pages.github.com", detect: (c) => {
      const evs = [header(c, "server", /github\.com/i), header(c, "x-github-request-id")].filter(Boolean) as Ev[];
      return evs.length ? evs : /\.github\.io$/.test(location.hostname) ? { source: "dom", detail: "*.github.io hostname" } : null;
    } },
  { name: "Cloudflare Pages", category: CAT.paas, url: "https://pages.cloudflare.com", detect: (c) =>
      /\.pages\.dev$/.test(location.hostname) ? { source: "dom", detail: "*.pages.dev hostname" } : header(c, "server", /cloudflare/i) && null },
  { name: "Heroku", category: CAT.paas, url: "https://www.heroku.com", detect: (c) =>
      header(c, "via", /vegur/i) || (/\.herokuapp\.com$/.test(location.hostname) ? { source: "dom", detail: "*.herokuapp.com hostname" } : null) },
  { name: "Fly.io", category: CAT.paas, url: "https://fly.io", detect: (c) => header(c, "fly-request-id") },
  { name: "Render", category: CAT.paas, url: "https://render.com", detect: (c) => header(c, "x-render-origin-server") },
  { name: "Firebase Hosting", category: CAT.paas, url: "https://firebase.google.com", detect: (c) =>
      header(c, "x-served-by", /firebase/i) || (/\.web\.app$|\.firebaseapp\.com$/.test(location.hostname) ? { source: "dom", detail: "firebase hostname" } : null) },
  { name: "Amazon Web Services", category: CAT.paas, url: "https://aws.amazon.com", detect: (c) =>
      header(c, "x-amz-request-id") || header(c, "x-amz-id-2") },

  /* CDN */
  { name: "Cloudflare", category: CAT.cdn, url: "https://www.cloudflare.com", detect: (c) =>
      header(c, "cf-ray") || header(c, "server", /cloudflare/i) || script(/cloudflareinsights/, "cloudflare insights") },
  { name: "Amazon S3", category: CAT.cdn, url: "https://aws.amazon.com/s3/", detect: (c) =>
      header(c, "server", /amazons3/i) ||
      header(c, "content-security-policy", /s3[.-][a-z0-9-]*\.amazonaws\.com|\.s3\.amazonaws\.com/) ||
      resource(/\.s3[.-][a-z0-9-]*\.amazonaws\.com|s3\.amazonaws\.com/, "s3.amazonaws.com asset") },
  { name: "Amazon CloudFront", category: CAT.cdn, url: "https://aws.amazon.com/cloudfront/", detect: (c) =>
      header(c, "x-amz-cf-id") || header(c, "via", /cloudfront/i) || resource(/\.cloudfront\.net/, "cloudfront.net asset") },
  { name: "Fastly", category: CAT.cdn, url: "https://www.fastly.com", detect: (c) =>
      header(c, "x-served-by", /cache-/) || header(c, "x-fastly-request-id") || header(c, "via", /fastly/i) },
  { name: "Akamai", category: CAT.cdn, url: "https://www.akamai.com", detect: (c) =>
      header(c, "x-akamai-transformed") || header(c, "server", /akamai/i) },
  { name: "jsDelivr", category: CAT.cdn, url: "https://www.jsdelivr.com", detect: () =>
      resource(/cdn\.jsdelivr\.net/, "cdn.jsdelivr.net") },
  { name: "unpkg", category: CAT.cdn, url: "https://unpkg.com", detect: () => resource(/unpkg\.com/, "unpkg.com") },
  { name: "cdnjs", category: CAT.cdn, url: "https://cdnjs.com", detect: () =>
      resource(/cdnjs\.cloudflare\.com/, "cdnjs.cloudflare.com") },

  /* Web servers & languages */
  { name: "nginx", category: CAT.server, url: "https://nginx.org", detect: (c) => {
      const v = /nginx\/?([\d.]+)?/i.exec(c.headers["server"] ?? "");
      return v ? { source: "header", detail: "server", version: v[1] } : null;
    } },
  { name: "Apache", category: CAT.server, url: "https://httpd.apache.org", detect: (c) =>
      header(c, "server", /apache/i) },
  { name: "Microsoft IIS", category: CAT.server, url: "https://www.iis.net", detect: (c) =>
      header(c, "server", /microsoft-iis/i) },
  { name: "LiteSpeed", category: CAT.server, url: "https://www.litespeedtech.com", detect: (c) =>
      header(c, "server", /litespeed/i) },
  { name: "Caddy", category: CAT.server, url: "https://caddyserver.com", detect: (c) =>
      header(c, "server", /caddy/i) },
  { name: "Express", category: CAT.server, url: "https://expressjs.com", detect: (c) =>
      header(c, "x-powered-by", /express/i) },
  { name: "PHP", category: CAT.lang, url: "https://www.php.net", detect: (c) => {
      const v = /php\/?([\d.]+)?/i.exec(c.headers["x-powered-by"] ?? "");
      return v ? { source: "header", detail: "x-powered-by", version: v[1] } : cookie("PHPSESSID");
    } },
  { name: "ASP.NET", category: CAT.lang, url: "https://dotnet.microsoft.com", detect: (c) =>
      header(c, "x-aspnet-version") || header(c, "x-powered-by", /asp\.net/i) },
  { name: "Laravel", category: CAT.lang, url: "https://laravel.com", detect: () =>
      cookie("laravel_session") || (cookie("XSRF-TOKEN") && dom('meta[name="csrf-token"]')) },
  { name: "Ruby on Rails", category: CAT.lang, url: "https://rubyonrails.org", detect: (c) =>
      header(c, "x-powered-by", /phusion|rails/i) || dom('meta[name="csrf-param"][content="authenticity_token"]') },
  { name: "Django", category: CAT.lang, url: "https://www.djangoproject.com", detect: () =>
      cookie("csrftoken") && dom("[name=csrfmiddlewaretoken]") },

  /* Security */
  { name: "HSTS", category: CAT.security, url: "https://developer.mozilla.org/docs/Web/HTTP/Headers/Strict-Transport-Security", detect: (c) =>
      header(c, "strict-transport-security") },
  { name: "Content Security Policy", category: CAT.security, url: "https://developer.mozilla.org/docs/Web/HTTP/CSP", detect: (c) =>
      header(c, "content-security-policy") || meta('meta[http-equiv="Content-Security-Policy"]') },
  { name: "X-Frame-Options", category: CAT.security, url: "https://developer.mozilla.org/docs/Web/HTTP/Headers/X-Frame-Options", detect: (c) =>
      header(c, "x-frame-options") },
  { name: "reCAPTCHA", category: CAT.security, url: "https://www.google.com/recaptcha/about/", detect: () =>
      (w.grecaptcha && js("grecaptcha")) || script(/google\.com\/recaptcha|recaptcha\.net/, "recaptcha script") },
  { name: "hCaptcha", category: CAT.security, url: "https://www.hcaptcha.com", detect: () =>
      (w.hcaptcha && js("hcaptcha")) || script(/hcaptcha\.com/, "hcaptcha script") },
  { name: "Cloudflare Turnstile", category: CAT.security, url: "https://www.cloudflare.com/products/turnstile/", detect: () =>
      script(/challenges\.cloudflare\.com\/turnstile/, "turnstile script") },

  /* Miscellaneous platform signals */
  { name: "Open Graph", category: CAT.misc, url: "https://ogp.me", detect: () =>
      document.querySelector("meta[property^='og:']") ? { source: "dom", detail: "meta[property*='og:']" } : null },
  { name: "Twitter Cards", category: CAT.misc, url: "https://developer.x.com/en/docs/x-for-websites/cards", detect: () =>
      meta('meta[name="twitter:card"]') },
  { name: "PWA", category: CAT.misc, url: "https://web.dev/progressive-web-apps/", detect: () =>
      dom("link[rel='manifest']") },
  { name: "Service Worker", category: CAT.misc, url: "https://developer.mozilla.org/docs/Web/API/Service_Worker_API", detect: () =>
      navigator.serviceWorker?.controller ? { source: "js", detail: "navigator.serviceWorker.controller" } : null },
  { name: "Websocket", category: CAT.misc, url: "https://developer.mozilla.org/docs/Web/API/WebSocket", detect: (c) =>
      html(c, /new WebSocket|wss:\/\//) },
  { name: "JSON-LD", category: CAT.misc, url: "https://json-ld.org", detect: () =>
      dom('script[type="application/ld+json"]') },
  { name: "RSS", category: CAT.misc, url: "https://www.rssboard.org", detect: () =>
      dom('link[type="application/rss+xml"], link[type="application/atom+xml"]') },
  { name: "AMP", category: CAT.misc, url: "https://amp.dev", detect: () => dom("html[amp], html[⚡]") },
  { name: "Sentry", category: CAT.misc, url: "https://sentry.io", detect: () =>
      (w.Sentry && js("Sentry")) || (w.__SENTRY__ && js("__SENTRY__")) || script(/browser\.sentry-cdn\.com|\/bundle(\.tracing)?(\.min)?\.js.*sentry/i, "sentry sdk") },
  { name: "Intercom", category: CAT.misc, url: "https://www.intercom.com", detect: () =>
      (w.Intercom && js("Intercom")) || script(/widget\.intercom\.io/, "intercom widget") },
  { name: "Crisp", category: CAT.misc, url: "https://crisp.chat", detect: () =>
      (w.$crisp && js("$crisp")) || script(/client\.crisp\.chat/, "crisp client") },
  { name: "Zendesk", category: CAT.misc, url: "https://www.zendesk.com", detect: () =>
      (w.zE && js("zE")) || script(/static\.zdassets\.com/, "zdassets script") },
  { name: "Firebase", category: CAT.misc, url: "https://firebase.google.com", detect: () =>
      (w.firebase && js("firebase")) || script(/firebasejs|gstatic\.com\/firebasejs/, "firebasejs script") },
  { name: "Supabase", category: CAT.misc, url: "https://supabase.com", detect: (c) =>
      resource(/\.supabase\.co/, "*.supabase.co requests") || html(c, /supabase\.co/) },
  { name: "Google Maps", category: CAT.misc, url: "https://developers.google.com/maps", detect: () =>
      (w.google?.maps && js("google.maps")) || script(/maps\.googleapis\.com/, "maps.googleapis.com") },
  { name: "YouTube Embed", category: CAT.misc, url: "https://www.youtube.com", detect: () =>
      dom('iframe[src*="youtube.com/embed"], iframe[src*="youtube-nocookie.com"]') },
  { name: "Vimeo Embed", category: CAT.misc, url: "https://vimeo.com", detect: () =>
      dom('iframe[src*="player.vimeo.com"]') },
];

/** A detected tech can imply another (shown with an IMPLIED badge). */
const IMPLICATIONS: Record<string, { name: string; category: string; url: string }[]> = {
  "Amazon S3": [{ name: "Amazon Web Services", category: CAT.paas, url: "https://aws.amazon.com" }],
  "Amazon CloudFront": [{ name: "Amazon Web Services", category: CAT.paas, url: "https://aws.amazon.com" }],
  "Next.js": [{ name: "React", category: CAT.jsFw, url: "https://react.dev" }],
  "Gatsby": [{ name: "React", category: CAT.jsFw, url: "https://react.dev" }],
  "Remix": [{ name: "React", category: CAT.jsFw, url: "https://react.dev" }],
  "Nuxt": [{ name: "Vue.js", category: CAT.jsFw, url: "https://vuejs.org" }],
  "SvelteKit": [{ name: "Svelte", category: CAT.jsFw, url: "https://svelte.dev" }],
  "WooCommerce": [{ name: "WordPress", category: CAT.cms, url: "https://wordpress.org" }],
  "Cloudflare Turnstile": [{ name: "Cloudflare", category: CAT.cdn, url: "https://www.cloudflare.com" }],
};

function runDetectors(ctx: Ctx): Detection[] {
  const found = new Map<string, Detection>();
  for (const d of DETECTORS) {
    try {
      const res = d.detect(ctx);
      if (!res) continue;
      const evidence = (Array.isArray(res) ? res : [res]).filter(Boolean) as Ev[];
      if (evidence.length === 0) continue;
      found.set(d.name, {
        name: d.name,
        category: d.category,
        url: d.url,
        version: evidence.find((e) => e.version)?.version,
        evidence,
        implied: false,
      });
    } catch {
      /* detector crashed on an exotic page — skip it */
    }
  }
  // Second pass: implied technologies.
  for (const det of Array.from(found.values())) {
    for (const imp of IMPLICATIONS[det.name] ?? []) {
      if (found.has(imp.name)) continue;
      found.set(imp.name, {
        ...imp,
        evidence: [{ source: "implied", detail: `implied by ${det.name}` }],
        implied: true,
      });
    }
  }
  return Array.from(found.values());
}

/* ------------------------------------------------------------------ */
/* UI                                                                  */
/* ------------------------------------------------------------------ */

const PALETTE = ["#34d399", "#f87171", "#fbbf24", "#38bdf8", "#a78bfa", "#fb923c", "#f472b6", "#4ade80"];

function colorFor(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

function evidenceLabel(e: Ev): string {
  if (e.source === "html") return "html";
  return `${e.source}: ${e.detail}`;
}

export default function SiteStack() {
  const [scanToken, setScanToken] = useState(0);
  const [ctx, setCtx] = useState<Ctx | null>(null);
  const [filter, setFilter] = useState("");
  const [copied, copy] = useCopy();

  // Fetch the current document's response headers through the background
  // worker so header-based detectors (PaaS, CDN, security) have signal.
  useEffect(() => {
    let alive = true;
    setCtx(null);
    (async () => {
      let headers: Record<string, string> = {};
      try {
        const res = await bgFetch(location.href, { method: "GET" }, { bodyType: "none", timeoutMs: 12_000 });
        headers = res.headers;
      } catch {
        /* offline or blocked — DOM/JS detectors still run */
      }
      if (alive) setCtx({ headers, html: document.documentElement.outerHTML.slice(0, 500_000) });
    })();
    return () => {
      alive = false;
    };
  }, [scanToken]);

  const detections = useMemo(() => (ctx ? runDetectors(ctx) : []), [ctx]);

  const groups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const visible = detections.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.evidence.some((e) => evidenceLabel(e).toLowerCase().includes(q)),
    );
    const map = new Map<string, Detection[]>();
    for (const d of visible) {
      const list = map.get(d.category) ?? [];
      list.push(d);
      map.set(d.category, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [detections, filter]);

  const exportJson = () =>
    JSON.stringify(
      detections.map(({ name, category, version, evidence, implied }) => ({
        name,
        category,
        version,
        implied: implied || undefined,
        evidence: evidence.map(evidenceLabel),
      })),
      null,
      2,
    );

  const iconBtn = (title: string, onClick: () => void, Icon: React.ComponentType<{ size?: number }>) => (
    <button
      title={title}
      onClick={onClick}
      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-mist-500 transition-colors hover:bg-white/[0.08] hover:text-mist-300"
    >
      <Icon size={13} />
    </button>
  );

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Header: count + actions */}
      <div className="flex items-center gap-2">
        <h2 className="flex-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mist-500">
          {ctx ? `${detections.length} technologies detected` : "Scanning…"}
        </h2>
        {iconBtn("Rescan", () => setScanToken((t) => t + 1), RefreshIcon)}
        {iconBtn(copied === "json" ? "Copied!" : "Copy as JSON", () => copy("json", exportJson()), CopyIcon)}
        {iconBtn("Download JSON", () => downloadText(exportJson(), `${location.hostname}-stack.json`, "application/json"), DownloadIcon)}
      </div>

      {/* Filter */}
      <TextInput
        placeholder="Filter by name, category, or source…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      {!ctx && (
        <div className="flex items-center gap-2 py-6 text-[11.5px] text-mist-500">
          <Spinner /> Scanning DOM, globals and response headers…
        </div>
      )}

      {ctx && groups.length === 0 && (
        <Empty>
          {detections.length === 0
            ? "Nothing detected — the site may be plain HTML or hide its stack behind a bundler."
            : `No technologies match “${filter}”.`}
        </Empty>
      )}

      {groups.map(([cat, list]) => (
        <div key={cat}>
          {/* Category header */}
          <div className="mb-1.5 flex items-center gap-2 px-0.5">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: colorFor(cat) }}
            />
            <span className="flex-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">
              {cat}
            </span>
            <span className="rounded-full bg-white/[0.06] px-1.5 py-px font-code text-[9px] text-mist-500">
              {list.length}
            </span>
          </div>

          {/* Items */}
          <div className="flex flex-col gap-1">
            {list.map((d) => {
              const c = colorFor(d.name);
              return (
                <div
                  key={d.name}
                  className="flex items-center gap-2.5 rounded-tool border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 transition-colors hover:bg-white/[0.05]"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold"
                    style={{ background: `${c}26`, color: c }}
                  >
                    {d.name[0].toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[12px] font-semibold text-mist-300">
                        {d.name}
                      </span>
                      {d.version && <Badge tone="accent">v{d.version}</Badge>}
                      {d.implied && <Badge>implied</Badge>}
                    </div>
                    <p
                      className="truncate font-code text-[9.5px] text-mist-500"
                      title={d.evidence.map(evidenceLabel).join(" · ")}
                    >
                      {d.evidence.map(evidenceLabel).join(" · ")}
                    </p>
                  </div>
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: "var(--wdp-ok)", boxShadow: "0 0 6px rgba(52,211,153,0.6)" }}
                    aria-hidden
                  />
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    title={`Open ${d.url}`}
                    className="shrink-0 text-mist-500 transition-colors hover:text-mist-300"
                  >
                    <ExportIcon size={13} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
