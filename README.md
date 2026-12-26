# Dawang Music

A personal-use web music search and playback application.

## Features

- Single-page music search and playback with parallel searches across four music sources, favorites, recently played tracks, playback modes, and download links. Search results are deduplicated across sources. Tencent search supports pagination without a fixed page or result-count limit.
- The current code integrates four search services: Kuwo (oiapi.net), Luoyue/Tencent Music (vkeys.cn), QQ Music (tang.api.s01s.cn), and JOOX (apicx.asia). These third-party services are maintained by their respective providers; availability, API formats, and access policies may change.
- Favorite data can be exported to or imported from JSON, and synchronized through GitHub or a NAS file.
- `playlists.json` stores synchronization data in fields such as `favorites`, `playlists`, `deletedPlaylists`, and `deletedFavorites`. The current page's primary management interface is still the favorites list. Retaining playlist data does not mean that the page already provides full playlist-editing functionality.

## Synchronization and Data Safety

- GitHub/NAS synchronization backs up local data first. GitHub synchronization also backs up a remote snapshot. Up to the five most recent backups are retained. Export your JSON data before clearing browser site data.
- GitHub/NAS synchronization generates stable identifiers from song titles and artist names, then merges favorites independently added on either side. Removing a favorite creates a timestamped deletion record; a more recent re-addition can override an older deletion record. Playlist deletion markers filter out old playlists that have not been updated since deletion; a playlist explicitly updated after deletion can reappear. JSON imports create a backup first, then merge with local favorites rather than replacing existing favorites, playlists, or deletion records. GitHub pushes rely on the file SHA from the Contents API; synchronization stops on concurrent modifications or permission errors and requires a new sync attempt. NAS synchronization rereads and compares the file version before writing, then reads the file back for verification. Because the browser file API does not provide an atomic cross-device compare-and-swap operation, a very small cross-device concurrency window cannot be eliminated completely. If a change is detected, writing is stopped rather than forcibly overwriting the file. Within the current browser tab, NAS/GitHub synchronization operations use a mutex to prevent duplicate concurrent starts.
- GitHub synchronization tokens are preferentially stored in the current browser session's `sessionStorage`. Tokens stored by older versions in `localStorage` are migrated on the first sync and removed from the old storage. Use a fine-grained Personal Access Token limited to this repository, grant only `Contents: Read and write`, and set an expiration date. Any script that can execute in this website's same-origin context may be able to read the browser session token.
- The JOOX request parameters include a frontend-visible access token. This value has appeared in the public repository history and must be treated as public. If it is a private credential, rotate it with the service provider. A static frontend cannot keep third-party credentials secret. A complete remediation requires a server-side proxy with server-side secrets (for example, a Cloudflare Worker) and configuring the credential as a server-side Secret. This repository is not yet connected to such a proxy, so this remains an outstanding security task.
- This is a public repository. Favorites and playlist data in `playlists.json` can be read by anyone. Do not sync data that you do not want to make public.

## Search and Playback Reliability

- Search requests use application-level timeouts configured by `fetchJsonT`: ordinary sources default to 12 seconds, while some endpoints use 4–8 seconds. JOOX search and playback URL resolution do not use a fixed application-level timeout. Other sources return and display independently while a JOOX request continues; JOOX results are merged incrementally when available. A slow JOOX response does not block results from other sources or get prematurely marked as failed by an 8-second timeout. The display order remains Kuwo, Luoyue, QQ, and JOOX, and ranking within each source is preserved.
- Tencent search requests pages continuously in batches of 10, with no fixed page-count or result-count limit. It stops after three consecutive pages without new songs (including empty pages, duplicate pages, or consecutive request failures) to prevent abnormal API behavior from causing an infinite loop. Results are deduplicated across sources using normalized song titles, artist names, and album names.
- Favorite and recently played records retain only song titles and artist names (apart from internal identifiers and timestamps required for favorite synchronization). They do not store source, album, or playback URL information. Older records are cleaned into the new format when read. Whenever a favorite or recently played track is selected, all sources are resolved in parallel again. Playback starts as soon as the first candidate returns a playable URL. If a lossless candidate becomes available later, playback switches to it automatically when the same track is still playing, while attempting to preserve playback progress. The next candidate is tried only if the first candidate fails to play. Initial playback is never delayed while waiting for lossless audio, and stale requests cannot replace a newly selected track.
- The play/pause button state is synchronized with the audio element's play, pause, and error events. Recently played tracks are stored only in the current browser and are limited to the latest 50 tracks; they are not automatically uploaded to GitHub or NAS.
- The layout adapts to dynamic viewport sizes and iPhone safe areas. Touch controls use a basic minimum touch-target size.
- A Web App Manifest, SVG icon, and Service Worker are provided. The app can be installed in supported HTTPS static-hosting environments and caches the application shell for offline access. Music search, playback URL resolution, and audio playback still require a network connection when offline; audio files are not cached.
- CI checks responsive-layout contracts across mobile portrait, mobile landscape, small-phone, tablet, and desktop breakpoints. It verifies that the search bar, tabs, and synchronization toolbar have matching heights. These static checks are not a substitute for screenshots on real devices. CI also does not replace actual music-source playback tests or iOS Home Screen installation verification.

## Project Structure

- Page structure and interaction logic are in `index.html`.
- Traditional/Simplified Chinese conversion and search-text normalization are in `text-utils.js`.
- Cross-source search-result deduplication is in `search-core.js`.
- Synchronization and player state are managed by `sync-core.js` and `player-core.js`, respectively.
- Styles are maintained separately in `styles.css`.
- PWA files are `manifest.webmanifest`, `sw.js`, and `icon.svg`.

## Development Checks

GitHub Actions checks inline JavaScript and synchronization-core module syntax, static HTML IDs, key player/search constraints, and synchronization-merge unit tests. Passing CI means only that these automated checks passed; it does not mean that end-to-end tests have been completed for real music sources, mobile Safari, or background playback.

## Sources and License

- The API integration logic is based in part on [CharlesPikachu/musicsquare](https://github.com/CharlesPikachu/musicsquare). Please also comply with that project's Apache License 2.0. The corresponding `LICENSE` file is included in this repository.
- The page layout and interactions are implemented by this project. Third-party music services, their data, trademarks, and content remain subject to their respective terms of service and rights-holder policies.
