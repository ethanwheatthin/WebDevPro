import { useMemo, useState } from "react";
import { Badge, Empty, Hint, Section } from "../ui/kit";

interface Detection {
  name: string;
  category: string;
  version?: string;
  url: string;
}

interface Detector {
  name: string;
  category: string;
  url: string;
  detect: () => string | boolean; // string = detected version
}

const w = window as unknown as Record<string, any>;

function hasScript(pattern: RegExp): boolean {
  return Array.from(document.scripts).some((s) => pattern.test(s.src));
}
function hasMeta(name: string, content?: RegExp): boolean {
  const m = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  return !!m && (!content || content.test(m.content));
}

const DETECTORS: Detector[] = [
  // JavaScript frameworks
  { name: "React", category: "JavaScript Framework", url: "https://react.dev", detect: () => {
      if (w.React?.version) return w.React.version;
      return !!document.querySelector("[data-reactroot], #root [class], [data-react-helmet]") &&
        (Array.from(document.querySelectorAll("*")).slice(0, 800) as any[]).some((el) =>
          Object.keys(el).some((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactContainer$")));
    } },
  { name: "Next.js", category: "JavaScript Framework", url: "https://nextjs.org", detect: () => !!w.__NEXT_DATA__ || !!document.getElementById("__next") || hasScript(/\/_next\//) },
  { name: "Vue.js", category: "JavaScript Framework", url: "https://vuejs.org", detect: () => w.Vue?.version || !!document.querySelector("[data-v-app]") || (Array.from(document.querySelectorAll("*")).slice(0, 800) as any[]).some((el) => el.__vue__ || el.__vue_app__) },
  { name: "Nuxt", category: "JavaScript Framework", url: "https://nuxt.com", detect: () => !!w.__NUXT__ || !!document.getElementById("__nuxt") },
  { name: "Angular", category: "JavaScript Framework", url: "https://angular.dev", detect: () => {
      const el = document.querySelector("[ng-version]");
      return el ? (el.getAttribute("ng-version") ?? true) : !!w.angular;
    } },
  { name: "Svelte", category: "JavaScript Framework", url: "https://svelte.dev", detect: () => !!document.querySelector("[class*='svelte-']") },
  { name: "jQuery", category: "JavaScript Library", url: "https://jquery.com", detect: () => w.jQuery?.fn?.jquery ?? !!w.jQuery },
  { name: "Gatsby", category: "JavaScript Framework", url: "https://www.gatsbyjs.com", detect: () => !!document.getElementById("___gatsby") },
  { name: "Remix", category: "JavaScript Framework", url: "https://remix.run", detect: () => !!w.__remixContext },
  { name: "Astro", category: "JavaScript Framework", url: "https://astro.build", detect: () => !!document.querySelector("astro-island, [data-astro-cid], astro-dev-toolbar") || hasMeta("generator", /astro/i) },
  { name: "Alpine.js", category: "JavaScript Library", url: "https://alpinejs.dev", detect: () => !!w.Alpine || !!document.querySelector("[x-data]") },
  { name: "htmx", category: "JavaScript Library", url: "https://htmx.org", detect: () => !!w.htmx || !!document.querySelector("[hx-get], [hx-post]") },
  { name: "Ember.js", category: "JavaScript Framework", url: "https://emberjs.com", detect: () => !!w.Ember },

  // CSS frameworks
  { name: "Tailwind CSS", category: "CSS Framework", url: "https://tailwindcss.com", detect: () => {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules ?? []).slice(0, 50)) {
            if (rule.cssText.includes("--tw-")) return true;
          }
        } catch { /* cross-origin sheet */ }
      }
      return false;
    } },
  { name: "Bootstrap", category: "CSS Framework", url: "https://getbootstrap.com", detect: () => w.bootstrap ? true : !!document.querySelector(".container .row .col, [class*='col-md-'], [data-bs-toggle]") },
  { name: "Bulma", category: "CSS Framework", url: "https://bulma.io", detect: () => !!document.querySelector(".navbar-burger, .is-primary.button") },
  { name: "Material UI", category: "CSS Framework", url: "https://mui.com", detect: () => !!document.querySelector("[class*='MuiBox-'], [class*='MuiButton-']") },
  { name: "Chakra UI", category: "CSS Framework", url: "https://chakra-ui.com", detect: () => !!document.querySelector("[class*='chakra-']") },

  // Analytics & marketing
  { name: "Google Analytics", category: "Analytics", url: "https://analytics.google.com", detect: () => !!w.ga || !!w.gtag || !!w.dataLayer || hasScript(/google-analytics\.com|googletagmanager\.com\/gtag/) },
  { name: "Google Tag Manager", category: "Analytics", url: "https://tagmanager.google.com", detect: () => hasScript(/googletagmanager\.com\/gtm/) },
  { name: "Plausible", category: "Analytics", url: "https://plausible.io", detect: () => !!w.plausible || hasScript(/plausible\.io/) },
  { name: "Fathom", category: "Analytics", url: "https://usefathom.com", detect: () => !!w.fathom || hasScript(/usefathom\.com|fathom\.js/) },
  { name: "Hotjar", category: "Analytics", url: "https://www.hotjar.com", detect: () => !!w.hj || hasScript(/hotjar\.com/) },
  { name: "Segment", category: "Analytics", url: "https://segment.com", detect: () => !!w.analytics?.track && hasScript(/segment\.(com|io)/) },
  { name: "Mixpanel", category: "Analytics", url: "https://mixpanel.com", detect: () => !!w.mixpanel },
  { name: "PostHog", category: "Analytics", url: "https://posthog.com", detect: () => !!w.posthog },
  { name: "Facebook Pixel", category: "Analytics", url: "https://www.facebook.com/business", detect: () => !!w.fbq },

  // CMS & platforms
  { name: "WordPress", category: "CMS", url: "https://wordpress.org", detect: () => {
      if (hasMeta("generator", /wordpress\s*([\d.]+)?/i)) {
        const m = document.querySelector<HTMLMetaElement>('meta[name="generator"]');
        const v = /wordpress\s*([\d.]+)/i.exec(m?.content ?? "");
        return v?.[1] ?? true;
      }
      return !!w.wp || hasScript(/\/wp-(content|includes)\//) || !!document.querySelector('link[href*="/wp-content/"]');
    } },
  { name: "Shopify", category: "E-commerce", url: "https://www.shopify.com", detect: () => !!w.Shopify },
  { name: "Wix", category: "CMS", url: "https://www.wix.com", detect: () => !!w.wixBiSession || hasMeta("generator", /wix/i) },
  { name: "Squarespace", category: "CMS", url: "https://www.squarespace.com", detect: () => !!w.Static?.SQUARESPACE_CONTEXT },
  { name: "Webflow", category: "CMS", url: "https://webflow.com", detect: () => !!w.Webflow || !!document.querySelector("html[data-wf-site]") },
  { name: "Drupal", category: "CMS", url: "https://www.drupal.org", detect: () => !!w.Drupal || hasMeta("generator", /drupal/i) },
  { name: "Ghost", category: "CMS", url: "https://ghost.org", detect: () => hasMeta("generator", /ghost/i) },
  { name: "Framer", category: "CMS", url: "https://www.framer.com", detect: () => hasMeta("generator", /framer/i) || !!document.getElementById("__framer-badge-container") },

  // Payments
  { name: "Stripe", category: "Payments", url: "https://stripe.com", detect: () => !!w.Stripe || hasScript(/js\.stripe\.com/) },
  { name: "PayPal", category: "Payments", url: "https://www.paypal.com", detect: () => !!w.paypal || hasScript(/paypal\.com\/sdk/) },
  { name: "Paddle", category: "Payments", url: "https://www.paddle.com", detect: () => !!w.Paddle },

  // CDN / infra
  { name: "Cloudflare", category: "CDN / Hosting", url: "https://www.cloudflare.com", detect: () => hasScript(/cdnjs\.cloudflare\.com|cloudflareinsights/) || !!document.querySelector("#cf-wrapper") },
  { name: "Vercel", category: "CDN / Hosting", url: "https://vercel.com", detect: () => hasScript(/_vercel\/insights|vercel-analytics/) || !!w.__VERCEL_INSIGHTS },
  { name: "Netlify", category: "CDN / Hosting", url: "https://www.netlify.com", detect: () => hasScript(/netlify/) },
  { name: "Google Fonts", category: "CDN / Assets", url: "https://fonts.google.com", detect: () => !!document.querySelector('link[href*="fonts.googleapis.com"], link[href*="fonts.gstatic.com"]') },
  { name: "Font Awesome", category: "CDN / Assets", url: "https://fontawesome.com", detect: () => !!document.querySelector('link[href*="font-awesome"], link[href*="fontawesome"], .fa, .fas, .fab') },
];

function runDetectors(): Detection[] {
  const found: Detection[] = [];
  for (const d of DETECTORS) {
    try {
      const res = d.detect();
      if (res)
        found.push({
          name: d.name,
          category: d.category,
          url: d.url,
          version: typeof res === "string" ? res : undefined,
        });
    } catch {
      /* detector crashed on an exotic page — skip it */
    }
  }
  return found;
}

export default function SiteStack() {
  const [scanToken, setScanToken] = useState(0);
  const detections = useMemo(runDetectors, [scanToken]);

  const categories = useMemo(() => {
    const map = new Map<string, Detection[]>();
    for (const d of detections) {
      const list = map.get(d.category) ?? [];
      list.push(d);
      map.set(d.category, list);
    }
    return Array.from(map.entries());
  }, [detections]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <Hint>
          Technology fingerprint of <span className="font-code">{location.hostname}</span>
        </Hint>
        <button
          onClick={() => setScanToken((t) => t + 1)}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>

      {categories.length === 0 && (
        <Empty>
          Nothing detected — the site may be plain HTML or hide its stack behind a
          bundler.
        </Empty>
      )}

      {categories.map(([cat, list]) => (
        <Section key={cat} title={cat}>
          <div className="flex flex-col gap-1.5">
            {list.map((d) => (
              <a
                key={d.name}
                href={d.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-tool border border-white/[0.06] px-3 py-2 text-[12px] text-mist-300 transition-colors hover:bg-white/[0.05]"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: "var(--wdp-accent)" }}
                />
                <span className="flex-1">{d.name}</span>
                {d.version && <Badge tone="accent">v{d.version}</Badge>}
              </a>
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}
