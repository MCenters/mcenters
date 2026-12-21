# M Centers website verification

## Red Panda

The bundled 2.1.3 add-on contains behavior and resource packs requiring Bedrock 1.21.80 or newer. It is 3,111,054 bytes, displayed as 2.97 MiB. Both header UUIDs and the red panda entity ID match 2.1.2. This website update does not change the game files.

## Checks performed

- Archive CRCs, both manifests, reciprocal pack dependencies, filenames, module versions and SHA-256 were checked. An intentionally mismatched test archive was rejected.
- Chromium loaded the pages at widths from 320 to 1440 pixels. The homepage, category and product page displayed the correct versions. The download matched the original add-on with and without JavaScript. The unconfigured build made no unexpected external requests.
- Separate local builds used dummy IDs. Browser tests intercepted all outbound requests and exercised rejection, analytics alone, ads alone, both together, GTM, saved choices and withdrawal. The Search Console token and ads.txt generation were checked in the test build. Dummy identifiers do not ship in the published settings.
- YouTube and Vimeo frame selection and local fallback were checked using intercepted requests. These tests did not stream from real provider accounts.
- Run `npm run check` to regenerate the static files and run the automated release, URL, metadata, consent and video tests. The Chromium checks were performed separately.

DNS, publishing, Google verification, ad approval, indexing, real account events and social crawler previews require a public deployment and appropriate accounts. See [README.md](README.md) for setup.
