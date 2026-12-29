# VNDB Storefront

A dark, roomy theme for [VNDB](https://vndb.org), written as plain custom CSS. It
replaces the sidebar with top bars, lays the visual novel page out like a store
page, and adds layouts for phones and tablets. No script or browser extension is
needed: VNDB's own Custom CSS box is enough.

**[Copy the theme](https://mysterken.github.io/vndb-custom-css/)** | [Install steps](#install)

This is an unofficial project. It is not affiliated with or endorsed by VNDB.

## Pictures

All pictures are of signed-out pages. Left is plain VNDB, right is the theme.
Signed in, the theme also styles your list buttons and options, which these
signed-out pictures do not show.

### Visual novel page

| Before | After |
| --- | --- |
| ![Visual novel page, plain VNDB](screenshots/novel-before.png) | ![Visual novel page with the theme](screenshots/novel-after.png) |

### Browse

| Before | After |
| --- | --- |
| ![Browse list, plain VNDB](screenshots/browse-before.png) | ![Browse list with the theme](screenshots/browse-after.png) |
| ![Cover cards, plain VNDB](screenshots/covers-before.png) | ![Cover cards with the theme](screenshots/covers-after.png) |

### Home page releases

| Before | After |
| --- | --- |
| ![Release tables, plain VNDB](screenshots/releases-shelves-before.png) | ![Release tiles with the theme](screenshots/releases-shelves-after.png) |

### Producer page

| Before | After |
| --- | --- |
| ![Producer page, plain VNDB](screenshots/producer-before.png) | ![Producer page with the theme](screenshots/producer-after.png) |

### Phone, upright

Both sides show one full phone screen: plain VNDB shrinks its desktop page to fit.

**Visual novel page**

| Before | After |
| --- | --- |
| <img src="screenshots/phone-novel-before.png" width="360" alt="Visual novel page on a phone in plain VNDB: the whole desktop layout with tiny text"> | <img src="screenshots/phone-novel-after.png" width="360" alt="Visual novel page on a phone with the theme: large cover, title and tabs"> |

**Cover cards**

| Before | After |
| --- | --- |
| <img src="screenshots/phone-cards-before.png" width="360" alt="Cover cards on a phone in plain VNDB: a long column of tiny rows"> | <img src="screenshots/phone-cards-after.png" width="360" alt="Cover cards on a phone with the theme: one large card per game"> |

**Browse**

| Before | After |
| --- | --- |
| <img src="screenshots/phone-browse-before.png" width="360" alt="Browse page on a phone in plain VNDB: filters and results in tiny text"> | <img src="screenshots/phone-browse-after.png" width="360" alt="Browse page on a phone with the theme: large search box, tabs, filters and results"> |

### Phone, sideways

| Before | After |
| --- | --- |
| ![Sideways phone, plain VNDB](screenshots/sideways-before.png) | ![Sideways phone with the theme](screenshots/sideways-after.png) |

### Tablet, upright

| Before | After |
| --- | --- |
| ![Tablet, plain VNDB](screenshots/tablet-before.png) | ![Tablet with the theme](screenshots/tablet-after.png) |

## Install

1. Open https://mysterken.github.io/vndb-custom-css/ and press **Copy the theme**.
   Or download [vndb.min.css](https://github.com/Mysterken/vndb-custom-css/releases/latest/download/vndb.min.css)
   (other versions are on the [Releases page](https://github.com/Mysterken/vndb-custom-css/releases)) and copy all of it.
2. On VNDB, open your profile, then **Edit**, then **Custom CSS**.
3. Paste it into the box and save.

To remove it, empty the box and save again.

## Browsers and limits

- Checked in Chrome 154 on desktop and in Chrome's phone and tablet emulation,
  and spot-checked in Firefox 146 on desktop. Safari has not been tested, and
  neither have real phones or tablets for this build.
- It needs a current browser: it relies on `:has()` and CSS nesting.
- On the visual novel page, moving the tabs and screenshots next to the cover
  needs CSS anchor positioning. Without it (Firefox 146, for example) they stay
  in their normal places.
- VNDB sends no viewport tag, so phones and tablets are recognised by their
  screen size and the page is enlarged with `zoom`. A browser set to show the
  "desktop site", or an unusual screen size, may get a different layout.
- It is built on VNDB's current markup. A change on VNDB's side can break parts
  of it.
- It was made and checked with VNDB's default skin.

## Build

You need Node.js 20 or newer.

```sh
npm ci
npm run build
```

This writes `dist/vndb.css` (readable) and `dist/vndb.min.css` (the one to
paste). The build fails if the output has something VNDB would remove
(backslashes, `@import`, `@charset`, `@font-face`, `javascript:`, `expression(`,
`binding:`), if braces do not balance, or if the minified file is over VNDB's
256 KB limit. Built files are not kept in the repository; releases carry them.

The page with the copy button is in `site/`. GitHub Pages publishes it with the
file of the latest release. To try it, build the theme, put the page together and
serve `dist/site` with any local web server:

```sh
node site/assemble.mjs dist/vndb.min.css 0.0.0
```

## Contributing

- The sources are in `src/`, one file per area. The number in each file name is
  its place in the cascade. `16-overrides.css` holds the few rules that only work
  when they come after the others.
- Write breakpoints as normal `max-width` and `min-width` queries. The build adds
  the matching phone and tablet queries (see the top of `build.mjs`).
- Do not use backslashes, not even in strings: type the character itself.
- Check a change in a wide window, a narrow one and, if you can, on a phone.
- Say in the pull request which pages you looked at. Pictures help; please take
  them signed out and keep them safe for work.

## License

[MIT](LICENSE). Game covers, screenshots and data shown in the pictures belong to
their respective owners.
