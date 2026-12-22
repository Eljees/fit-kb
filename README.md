# fit-kb

[![CI](https://github.com/z00mggwp/fit-kb/actions/workflows/ci.yml/badge.svg)](https://github.com/z00mggwp/fit-kb/actions/workflows/ci.yml)

**"Photo must be under 200 KB." Type the limit, get the sharpest photo that fits.**

**[Open fit-kb →](https://z00mggwp.github.io/fit-kb/)**

Job applications, exam registrations, visa forms and school portals reject photos over some small limit. Most compressors give you a quality slider and let you guess. fit-kb takes the limit itself.

- Any limit: 50 KB, 200 KB, 1.5 MB, with an optional minimum
- Exact pixel sizes for ID photos (cropped from the centre, never stretched)
- Many photos at once; choose, drop or paste
- JPG or WebP output
- Photos never leave your device, and location data is dropped from the result

## How it picks the result

It keeps the full pixel size and searches for the highest quality under the limit. Only when the quality would look bad does it reduce the pixel size and search again. 1 KB is counted as 1000 bytes, so the result also passes forms that count 1024.

For a form that accepts a range such as 20–50 KB, set **Minimum size** to
`20 KB` and **Maximum size** to `50 KB`. Leave the minimum blank if you only
have an upper limit. If no result fits the requested range, fit-kb shows an
error instead of offering an out-of-range file.

HEIC photos work only in browsers that can open them (Safari).

## Develop

```sh
npm test
npm run serve   # http://localhost:8120
```

The search is in `site/fit.js`, the page in `site/app.js`. No dependencies, no build step.

## License

MIT
