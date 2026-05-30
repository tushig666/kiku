# NEOKIKU DISCOVERY ENGINE: TECHNICAL DESIGN DOCUMENT

## 1. Definition: What is the Discovery Engine?
The **Discovery Engine** is a unified abstraction layer that sits between NeoKiku's UI and third-party audio platforms (YouTube, SoundCloud). Instead of trying to "host" their entire websites (which is blocked by browser security), NeoKiku acts as a **headless browser** for their data. It fetches results via APIs and renders them using official, authenticated player embeds controlled by NeoKiku's React state.

---

## 2. Technical Stack & Integrations
The engine uses a hybrid approach to ensure compatibility and compliance:
- **Search**: Leverages Genkit and official Platform APIs (YouTube Data API v3 / SoundCloud Public API) to return clean metadata (Title, Artist, Thumbnail, ID).
- **Playback**: Uses the **YouTube IFrame Player API** and the **SoundCloud Widget API**.
- **State Management**: A global `AudioProvider` synchronizes the NeoKiku UI (play/pause, progress) with the hidden or visible iframe players.

---

## 3. The User Journey (Interaction Model)
When a user interacts with NeoKiku, the flow is strictly internal:
1. **Search**: User types "Lofi" in the NeoKiku search bar.
2. **Result Rendering**: NeoKiku displays a native list of cards (Title, Artist, Thumbnail) fetched via the API.
3. **Selection**: User clicks a result.
4. **Playback Activation**: 
   - A hidden `<iframe>` for the specific platform is initialized.
   - The **Player Overlay** (Mini Player) slides up.
5. **Consumption**: The user listens while browsing other parts of NeoKiku.

---

## 4. The Player Overlay System
The **Player Overlay** is a custom React component that "wraps" the external player.
- **Visuals**: NeoKiku renders the album art, custom progress bars, and high-quality visualizers.
- **Controls**: NeoKiku's buttons send commands (e.g., `player.playVideo()`) into the `<iframe>`.
- **Experience**: The user never sees the cluttered YouTube UI or SoundCloud comments; they only see the NeoKiku aesthetic.

---

## 5. Offline & Synchronization
- **Metadata Sync**: When a track is "Downloaded" or "Saved," its metadata (IDs, URLs, Titles) is saved to **Firebase Firestore**.
- **Offline Playback**: 
  - *Reality Check*: Browsers cannot download and store full YouTube video files for offline use legally or technically via standard web APIs.
  - *Solution*: NeoKiku caches metadata for offline browsing. Actual audio streaming requires a connection, but NeoKiku will gracefully handle "Connection Lost" states by showing cached library data.

---

## 6. Constraints & Limitations
- **X-Frame-Options**: We cannot load `youtube.com/watch`. We *must* load `youtube.com/embed/[ID]`.
- **CORS**: We cannot "scrape" thumbnails from external sites; we must use their provided CDN URLs.
- **Autoplay**: Mobile browsers require a user gesture (a click) to start audio/video. NeoKiku handles this by initiating the player only on a user click.

---

## 7. Wireframe Descriptions
- **Search Screen**: Large, focused input at top-left. Results appear in a "Bento-grid" style below.
- **Mini Player**: A sticky glassmorphism bar at the bottom with a pulsing "KIKU" wave.
- **Full Player**: A full-screen immersive view with a high-resolution visualizer and large "KIKU" branding.

---

## 8. Web (Next.js) vs. Mobile (Flutter)
| Feature | Next.js Architecture (Web) | Flutter Architecture (Mobile) |
|---------|---------------------------|-------------------------------|
| **Install** | Zero (URL based) | App Store Required |
| **API Use** | Official Embeds (Required) | Can use WebView + JS Injection |
| **UI Control** | Overlaying (Very High) | Direct Manipulation (Total) |
| **Updates** | Instant (CI/CD) | App Store Review (Slow) |

**Conclusion**: The Next.js architecture is superior for v1 because it allows for rapid discovery and sharing via simple URLs, whereas the Flutter app would be a high-friction install for a new user.

---
## Recommended Architecture
### v1 (Next.js)
- **API-First**: Use Genkit to normalize search results from multiple sources.
- **IFrame Shell**: Build a "Shell" component that manages the lifecycle of the YouTube/SoundCloud iframe players.

### Long-Term (Flutter/Native)
- Only move to Native if "Background Playback" (screen off) becomes the #1 requested feature, as browsers restrict this heavily.
