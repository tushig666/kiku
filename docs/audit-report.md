# KIKU WEBVIEW & SEARCH SYSTEM AUDIT REPORT

## 1. Executive Summary
The KIKU project is currently a **Next.js (Web) application**, not a Flutter mobile app. The "external navigation" issue is a fundamental behavior of standard web architecture where external links (`<a>` tags) are configured to open in new browser tabs. There is currently **zero infrastructure** for internal browsing or metadata interception.

## 2. Root Cause Analysis
The primary reason users leave KIKU is the use of native HTML anchor tags (`<a>`) with `target="_blank"`. In a web context, this forces the browser to handle the URL externally (or open the associated native app if installed on the device), effectively terminating the KIKU session.

## 3. Navigation Audit
| File | Line | Code Snippet | Root Cause |
|------|------|--------------|------------|
| `src/app/page.tsx` | 70 | `<a key={source.name} href={source.url} target="_blank" ...>` | Standard HTML link to external domain. |
| `src/app/page.tsx` | 132 | `<a href="https://www.youtube.com" target="_blank" ...>` | Hardcoded external YouTube link. |

## 4. WebView Audit
* **Status**: NOT IMPLEMENTED.
* **Findings**: There are no `<iframe>`, `WebView`, or Proxy components present in the codebase. The application is a standard static-route Next.js app.
* **Reactivity**: There is no "Browser Mode" route (e.g., `/browser`) that can host external content while keeping KIKU's UI active.

## 5. Navigation Flow Diagram

### CURRENT FLOW (CRITICAL FAILURE)
`KIKU (Web App)` → `User Clicks YouTube` → `Browser processes target="_blank"` → `User leaves KIKU` → `External YouTube Tab/App Opens`.

### EXPECTED FLOW (REFACTOR TARGET)
`KIKU (Web App)` → `User Clicks YouTube` → `Internal Route (/browser?url=...)` → `KIKU Shell + Internal Iframe/Player` → `User Browses` → `KIKU Intercepts Metadata`.

## 6. Architecture Problems
| Issue | Rank | Description |
|-------|------|-------------|
| **Missing Browser Route** | **CRITICAL** | No internal page exists to "host" external sites. |
| **Iframe Restrictions** | **HIGH** | Major platforms (YouTube/SoundCloud) block standard `<iframe>` embedding via `X-Frame-Options`. |
| **Static Search** | **MEDIUM** | `SEARCH_RESULTS` is currently an empty hardcoded array; no API discovery layer exists. |

## 7. WebView Readiness Report
The current architecture **cannot** support internal browsing in its current state because:
1. **Security Headers**: YouTube/SoundCloud forbid being loaded inside iframes on other domains.
2. **Missing Controller**: There is no logic to communicate between an embedded site and the KIKU shell.

## 8. Step-by-Step Fix Strategy
1. **Refactor Navigation**: Replace all `<a>` tags with a custom `InternalLink` component that navigates to a new `/browser` route.
2. **Create Browser UI**: Implement a persistent "Shell" (Top bar + KIKU Controls) that remains visible while the user "browses".
3. **API Integration**: Since literal full-site embedding is blocked by YouTube, we must pivot to using the **YouTube IFrame API** and **SoundCloud Widget API** to create a custom "Browser Experience" that feels internal but complies with security policies.
4. **Metadata Scraper**: Implement a server-side or client-side metadata fetcher to extract song info from URLs shared to the KIKU shell.

---
*End of Audit*
