// import "server-only";

// import { headers } from "next/headers";

// export async function getClientMetadata() {
//      const headersList = await headers();

//      const userAgent = headersList.get("user-agent");

//      const forwardedFor = headersList.get("x-forwarded-for");
//      const realIp = headersList.get("x-real-ip");

//      const ipAddress = forwardedFor?.split(",")[0]?.trim() || realIp || null;

//      return { ipAddress, userAgent, };
// }

import "server-only";

import { headers } from "next/headers";

export interface ClientMetadata {
     ipAddress: string | null;
     userAgent: string | null;
     city: string | null;
     country: string | null;
     os: string | null;
     browser: string | null;
     deviceType: "mobile" | "tablet" | "desktop" | null;
}

// ─── Parsing User-Agent (regex maison, sans dépendance) ────────────────────

function parseOS(ua: string): string | null {
     if (/Windows NT/i.test(ua)) return "Windows";
     if (/Mac OS X/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua)) return "macOS";
     if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
     if (/Android/i.test(ua)) return "Android";
     if (/CrOS/i.test(ua)) return "ChromeOS";
     if (/Linux/i.test(ua)) return "Linux";
     return null;
}

function parseBrowser(ua: string): string | null {
     // l'ordre compte : Edge/Opera/Chrome incluent tous "Safari" ou "Chrome" dans leur UA
     if (/Edg\//i.test(ua)) return "Edge";
     if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return "Opera";
     if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return "Chrome";
     if (/Firefox\//i.test(ua)) return "Firefox";
     if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return "Safari";
     if (/MSIE|Trident/i.test(ua)) return "Internet Explorer";
     return null;
}

function parseDeviceType(ua: string): ClientMetadata["deviceType"] {
     if (/iPad|Android(?!.*Mobile)|Tablet/i.test(ua)) return "tablet";
     if (/Mobi|iPhone|iPod/i.test(ua)) return "mobile";
     return "desktop";
}

// ─── Géolocalisation IP (appel externe, ipapi.co) ───────────────────────────

// const PRIVATE_OR_LOCAL_IP = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|::1$|localhost$)/i;

// async function getGeoFromIp(
//   ip: string | null
// ): Promise<{ city: string | null; country: string | null }> {
//      if (!ip || PRIVATE_OR_LOCAL_IP.test(ip)) {
//           return { city: null, country: null };
//      }

//      try {
//           const controller = new AbortController();
//           const timeout = setTimeout(() => controller.abort(), 3000);

//           const res = await fetch(`https://ipapi.com/${ip}/json/`, {
//                signal: controller.signal,
//                // évite que Next.js mette cette réponse en cache entre différents utilisateurs
//                cache: "no-store",
//           });
//           clearTimeout(timeout);

//           if (!res.ok) return { city: null, country: null };

//           const data = await res.json();
//           if (data?.error) return { city: null, country: null };

//           return {
//                city: data.city ?? null,
//                country: data.country_name ?? null,
//           };
//      } catch {
//           // timeout, rate limit, ou erreur réseau : on ne bloque jamais la requête pour ça
//           return { city: null, country: null };
//      }
// }

function getApproximateLocation() {
     // le fuseau horaire est souvent nommé d'après une ville représentative
     // ex: "Europe/Paris", "Africa/Porto-Novo", "America/New_York"
     const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
     const [continent, cityRaw] = timeZone.split("/");
     const city = cityRaw ? cityRaw.replace(/_/g, " ") : null;
   
     // le code région de la locale du navigateur (ex: "FR" dans "fr-FR")
     // donne un pays approximatif, converti en nom lisible
     const locale = Intl.DateTimeFormat().resolvedOptions().locale;
     const regionCode = new Intl.Locale(locale).maximize().region ?? null;
   
     const country = regionCode
          ? new Intl.DisplayNames([locale], { type: "region" }).of(regionCode)
          : null;
   
     return {
          city,          // approximation, ex: "Paris"
          country,       // approximation, ex: "France"
          timeZone,      // valeur brute, ex: "Europe/Paris"
          regionCode,    // code ISO, ex: "FR"
     };
}

// ─── Fonction principale ────────────────────────────────────────────────────

export async function getClientMetadata(): Promise<ClientMetadata> {
     const headersList = await headers();

     const userAgent = headersList.get("user-agent");

     const forwardedFor = headersList.get("x-forwarded-for");
     const realIp = headersList.get("x-real-ip");

     const ipAddress = forwardedFor?.split(",")[0]?.trim() || realIp || null;

     // const [{ city, country }] = await Promise.all([getGeoFromIp(ipAddress)]);
     const approximateLocation = getApproximateLocation();

     return {
          ipAddress: ipAddress,
          userAgent: userAgent,
          city:  null,
          country:  null,
          os: userAgent ? parseOS(userAgent) : null,
          browser: userAgent ? parseBrowser(userAgent) : null,
          deviceType: userAgent ? parseDeviceType(userAgent) : null,
     };
}