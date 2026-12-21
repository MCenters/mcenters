# M Centers • GitHub Pages

This project includes the React source and the finished static site in `docs/`. The homepage belongs to M Centers. Red Panda has its own product page. The included build targets [mcenters.net](https://mcenters.net/) and has all Google IDs blank.

## Publish

1. Extract the ZIP into a Git repository. Keep the folder structure, including `docs/.nojekyll` and `docs/CNAME`. Commit the files and push your branch.
2. In **Settings → Pages**, choose **Deploy from a branch**, select the branch and **/docs**, then save. No server-side runtime or build action is needed.
3. Verify ownership of `mcenters.net` in GitHub, select it as the custom domain and configure its DNS at your domain provider. Follow [GitHub’s domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Enable HTTPS once the certificate is available. The CNAME file alone cannot configure DNS.
4. After deployment, open the home, Wildlife and Red Panda pages. Check that the download filename matches [the release feed](docs/releases.json). Test the trailer and share the product URL, not the download URL.
5. In [Google Search Console](https://search.google.com/search-console/), verify a domain property with DNS or a URL-prefix property with the HTML meta tag. Submit `https://mcenters.net/sitemap.xml`. Inspect `https://mcenters.net/`, `https://mcenters.net/categories/wildlife/` and `https://mcenters.net/addons/red-panda/`. Indexing, displayed site names and rankings remain up to the search engine.

For a GitHub project address, set `baseUrl` in [site.config.json](site.config.json) to your full HTTPS project URL ending in a slash, set `customDomain` to false and rebuild. Hosting the brand at the root domain lets Google consider a distinct [site name](https://developers.google.com/search/docs/appearance/site-names). A repository subfolder cannot set the domain’s robots.txt or ads.txt.

## Local preview and updates

Use Node.js 22 or 24. Run the following in the project root for a clean install, rebuild and test. You can skip the first two commands to preview the existing build.

```sh
npm ci
npm run check
python -m http.server 8080 --directory docs --bind 127.0.0.1
```

Open [localhost:8080](http://localhost:8080/). Use an HTTP server to test directory links, videos and sharing. After editing the source or settings, commit the updated `docs/` along with your source changes. The website has no public app version that could be confused with a pack version.

### Release a pack

- Put the new archive in `docs/downloads/`. Remove superseded archives from that folder. The catalog accepts one listed version per product.
- Edit [src/catalog.mjs](src/catalog.mjs). Set the filename, add versioned release notes, and retain the existing slug so shared links remain valid. For another product, add a catalog entry with a unique slug and its artwork. Generic product pages are automatic. Put custom interactions in [src/main.jsx](src/main.jsx).
- Each listed archive needs one behavior pack and one resource pack, with matching header versions, module versions, minimum engine versions and reciprocal dependencies. The filename must end in `_<version>.mcaddon`. These checks reflect the M Centers packaging convention. Update [scripts/release.mjs](scripts/release.mjs) if the pack format changes.
- Run `npm run check`. The build reads the version, minimum Bedrock requirement, byte count and SHA-256 from the file. It regenerates the cards, product pages, share pictures, embeds, sitemap, [version.txt](docs/version.txt) and [releases.json](docs/releases.json). Each product also has its own [version.txt](docs/addons/red-panda/version.txt) and [release.json](docs/addons/red-panda/release.json). Edit the catalog and packs instead of editing generated files.
- For a removed product, remove its old generated folders in `docs/addons/`, `docs/embed/` and any unused category or share images before deployment. The build leaves manual media and directories in place.

### Set a trailer without rebuilding

Edit [docs/videos.json](docs/videos.json). Set `red-panda.youtubeUrl` to a public YouTube watch, Share, Shorts, live or embed URL. A start timestamp is supported. Keep it blank to use `videoUrl` for a public Vimeo URL with a numeric ID or a direct HTTPS .mp4 URL. Use only public links from trusted hosts. Arbitrary HTML embeds are rejected. Either field may be omitted.

The supplied local trailer plays when both settings are empty or invalid. Visitors can switch to the local file if a provider blocks playback. A valid provider URL loads its player only when the visitor opens the trailer. Upload a video with embedding allowed. Commit the JSON file and let Pages redeploy.

### Sharing

Each crawlable page includes its content in HTML, a canonical URL, Open Graph and X card tags, a 1200 × 630 JPEG, and JSON-LD. Social platforms control whether they show a card and how long they cache it. To share a release, copy its canonical link from **Share or embed this add-on**. For an external website allowing iframe embeds, use the supplied card. It has no tracking scripts and opens the current product page.

```html
<iframe title="Red Panda by M Centers" src="https://mcenters.net/embed/red-panda/" width="620" height="320" style="border:0;max-width:100%" loading="lazy"></iframe>
```

The original site art is used for each card. Keep the Inter font license with the card generator. The website’s React and font credits are in [credits.txt](docs/credits.txt).

## Google settings

All settings live in [site.config.json](site.config.json). Use public identifiers only. Never include API keys, credentials or OAuth secrets in the project. Rebuild with `npm run check` and redeploy after changing these settings.

| Field | Value and behavior |
| --- | --- |
| `searchConsoleVerification` | Only the content token from the Search Console verification tag. The build inserts it into the homepage. Skip this when using DNS verification. |
| `google.ga4` | GA4 web stream measurement ID beginning with G-. Enables page views and custom analytics events after opt-in. |
| `google.adsId` | Google Ads ID beginning with AW-. Enables the Google Ads tag after advertising consent. |
| `google.downloadConversionLabel` | The conversion action label alone. With an Ads ID this sends one conversion event per add-on download click. |
| `google.tagManager` | GTM container ID. Use it instead of direct GA4 and Ads IDs. Create tags and triggers inside the GTM account. |
| `google.adsenseClient` | Publisher ID in ca-pub- format with 16 digits. Generates the account verification meta tag and root ads.txt for a directly owned account. |
| `google.adsenseSlot` | Numeric responsive display ad unit ID. With a publisher ID, allows a manually positioned unit below the home and category content. Leave blank to verify a publisher without requesting ads. |

Direct Google tags use a consent default of denied. The optional controls appear only when measurement or ads are enabled. Users can reject all, allow separate categories or change their choice in the footer. The browser stores the selection for up to 180 days. Settings changes invalidate prior selections. Declining tracking leaves the downloads usable. Ad personalization remains denied. The supplied controls are not a Google-certified CMP. Review [Google’s CMP requirements](https://support.google.com/adsense/answer/13554116) before enabling ads for the relevant regions. If needed, integrate a certified provider and coordinate its decisions with the controls before turning on ad requests. Review the privacy page and audience settings for your actual deployment. Leave Auto ads off in AdSense to keep the manual placements.

### Events and verification

- `addon_download` measures clicks, not completed installs. It includes the product slug, version and filename. With a direct Ads ID and label the code sends the matching conversion separately. Avoid also counting an imported GA4 conversion for the same action as a primary goal.
- `trailer_open` records opening the player. `trailer_source` records the selected provider. `trailer_start` and `trailer_complete` are available for direct video playback, including the local MP4. Embedded providers control their own playback telemetry.
- `discord_click` records outbound Discord clicks. `share` records successful copies of a release link or embed code.
- In GTM mode use Custom Event triggers and consent checks. Require `mc_analytics` for analytics and `mc_ads` for advertising. The site pushes `addon_download` once. Configure any Ads conversion in GTM. Review all container tags before publishing. [Google consent guide](https://developers.google.com/tag-platform/security/guides/consent)
- After adding real IDs, use [Tag Assistant](https://tagassistant.google.com/) and GA4 DebugView to check acceptance, rejection, one download click, trailer and support events. Confirm the conversion in Google Ads and review the publisher account separately. External approvals and real Google account reporting cannot be tested with empty identifiers.
