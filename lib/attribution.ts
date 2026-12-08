// Lead-source attribution for the contact form.
//
// Every application gets a utm_source / utm_medium, even when the visitor
// didn't arrive from a tagged link:
//   - tagged link (utm_* / gclid / fbclid / ttclid) → those values
//   - search engine without tags                   → e.g. google / organic
//   - social site without tags                     → e.g. instagram / social
//   - any other website                            → <hostname> / referral
//   - typed URL, bookmark, no referrer             → direct / none
//
// The first source of a visit is kept in sessionStorage, so a visitor who
// lands from an ad and then browses to another page before applying is still
// attributed to the ad.

const STORAGE_KEY = "inn_attribution";

const CLICK_IDS: Record<string, { source: string; medium: string }> = {
  gclid: { source: "google", medium: "cpc" },
  fbclid: { source: "facebook", medium: "social" },
  ttclid: { source: "tiktok", medium: "cpc" },
  msclkid: { source: "bing", medium: "cpc" },
};

const SEARCH_ENGINES: [RegExp, string][] = [
  [/(^|\.)google\./, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)yahoo\./, "yahoo"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)yandex\./, "yandex"],
  [/(^|\.)ecosia\.org$/, "ecosia"],
];

const SOCIAL_SITES: [RegExp, string][] = [
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "facebook"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube"],
  [/^t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, "twitter"],
];

function fromReferrer(): Record<string, string> {
  let host = "";
  try {
    host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : "";
  } catch {
    host = "";
  }

  if (!host || host === window.location.hostname) {
    return { utm_source: "direct", utm_medium: "none" };
  }
  for (const [re, name] of SEARCH_ENGINES) {
    if (re.test(host)) return { utm_source: name, utm_medium: "organic" };
  }
  for (const [re, name] of SOCIAL_SITES) {
    if (re.test(host)) return { utm_source: name, utm_medium: "social" };
  }
  return { utm_source: host.replace(/^www\./, ""), utm_medium: "referral" };
}

export function getAttribution(): Record<string, string> {
  const urlParams: Record<string, string> = {};
  new URLSearchParams(window.location.search).forEach((value, key) => {
    urlParams[key] = value;
  });

  const clickId = Object.keys(CLICK_IDS).find((k) => urlParams[k]);
  const isTagged = Boolean(urlParams.utm_source || clickId);

  let attribution: Record<string, string> | null = null;

  if (isTagged) {
    // New campaign visit: the URL wins, and fills in source/medium if only a click id is present
    attribution = { ...urlParams };
    if (!attribution.utm_source && clickId) {
      attribution.utm_source = CLICK_IDS[clickId].source;
      attribution.utm_medium = attribution.utm_medium || CLICK_IDS[clickId].medium;
    }
  } else {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) return { ...JSON.parse(stored), ...urlParams };
    } catch {
      /* storage unavailable — fall through */
    }
    attribution = { ...urlParams, ...fromReferrer() };
  }

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(attribution));
  } catch {
    /* storage unavailable — attribution still sent for this page */
  }
  return attribution;
}
