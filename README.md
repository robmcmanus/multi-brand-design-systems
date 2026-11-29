# Multi-brand design systems

Three design systems for three invented brands, built from one shared token architecture. A brand toggle on the case study page switches the whole interface between them.

The brands differ in more than colour. Each has its own palette, type, spacing, radius and motion, and its own set of components.

| Brand | Character |
|---|---|
| Brand 1 | Light, restrained. White canvas, near-black type, cool greys, indigo accent. Square controls. |
| Brand 2 | Warm and bold. Warm neutrals, yellow action colour, condensed display type. |
| Brand 3 | Dark and technical. Deep blue-black canvas, cyan glow accents, Space Grotesk. Dark by default, with a light mode. |

## Repository layout

```
packages/design-system/     Tokens, build script, components, Storybook
  tokens/
    primitives/             Raw values: global scales + one file per brand
    semantic/               Purpose-based tokens, one file per brand (+ brand-3-light overrides)
    component/              Component tokens (button, input, card, ...)
  build-tokens.mjs          Style Dictionary build -> build/css/
  scripts/                  Figma and Swift token builds
packages/design-system-swift/  Swift package sources (generated tokens + support types)
Package.swift               Swift package manifest (at the root so SwiftPM can use the repo)
apps/website/               Case study site
.github/workflows/          CI
```

## Token architecture

Tokens follow the W3C Design Tokens format and have three tiers.

1. **Primitives** hold raw values, for example `color.neutral.500`.
2. **Semantic tokens** describe purpose and are the only layer that differs per brand, for example `color.action.background`.
3. **Component tokens** scope semantic tokens to a component, for example `button.primary.background`.

Radius is role-based: `border-radius.control` covers buttons, text fields, dropdowns and tabs. `border-radius.container` covers cards, modals and panels. Brands change their character by changing a few role values, not one value per component.

## Brand switching

The build outputs one CSS file per brand, scoped to an attribute:

```html
<html data-brand="1"> <!-- 1, 2 or 3 -->
```

All brand files load together, and the attribute decides which one applies.

Brand 3 is dark by default and also has a light mode, applied on top of its dark base:

```html
<html data-brand="3" data-theme="light">
```

`brand-3-light.json` holds colour and shadow overrides only. Brands 1 and 2 have one theme each.

## Getting started

Requires Node.js 22 or later.

```bash
npm install --legacy-peer-deps
npm run tokens --workspace=packages/design-system      # build the CSS tokens
npm run storybook --workspace=packages/design-system   # run Storybook
```

## Swift (SwiftUI)

Brand 2 tokens are also available as a Swift package, `FolioTokens`, for the iOS movie app. The generated file is committed, so Swift Package Manager can use this repository directly:

```swift
.package(url: "https://github.com/robmcmanus/multi-brand-design-systems.git", branch: "main")  // switch to a version once tagged
```

Tokens keep the three tiers and their aliases:

```swift
import FolioTokens

Text("Now showing")
    .font(.token(family: Brand2.Semantic.Typography.FontFamily.display,
                 size: Brand2.Semantic.Typography.Size._3xl,
                 weight: Brand2.Semantic.Typography.Weight.display,
                 relativeTo: .largeTitle))
    .foregroundStyle(Brand2.Semantic.Color.Text.primary)
    .padding(Brand2.Semantic.Spacing.Component._100)
    .background(Brand2.Component.Card.background)
```

After changing a token, regenerate the Swift file and commit it with the JSON change:

```bash
npm run tokens:swift --workspace=packages/design-system
```

The `build-tokens` check fails if the committed Swift file is out of date, and `swift-test` builds and tests the package. Brand 3's light overrides are not generated yet.

### Fonts

The package bundles the Brand 2 fonts from [Google Fonts](https://github.com/google/fonts), each under the SIL Open Font License 1.1 (licences next to the files in `Resources/Fonts`):

| Family | File | Weights used |
|---|---|---|
| DM Sans | `DMSans-Variable.ttf` (variable, `opsz` and `wght`) | 400, 500, 600 |
| Barlow Condensed | `BarlowCondensed-SemiBold.ttf`, `BarlowCondensed-Bold.ttf` | 600, 700 |
| DM Mono | `DMMono-Regular.ttf` | 400 |

Register them once at launch, before any view uses a token font:

```swift
@main
struct MovieApp: App {
    init() { FolioFonts.register() }
    var body: some Scene { WindowGroup { ContentView() } }
}
```

`Font.token(family:size:weight:)` then picks the matching DM Sans instance from the variable file. One difference from the web: SwiftUI uses DM Sans's default 9pt optical size for weight 400 and the 14pt instances for 500 and 600, where browsers set the optical size from the font size. Widths differ by under 1% at 40pt. To add a weight or family, add the file here and the token that uses it.

## Source of truth

The token files in this repository are the source of truth. The Figma variables mirror them by name:

- `Brand N / Primitives` and `Brand N / Semantic` in Figma map to `primitives/brand-N.json` and `semantic/brand-N.json`.
- Change tokens here first, then update the matching Figma variable. If you change Figma first, copy the change into the JSON in the same session.

## Continuous integration

Every push and pull request runs these checks. A failure on any of them blocks the merge.

- `build-tokens` (`.github/workflows/build-tokens.yml`): builds the tokens. A broken token reference fails the run, and so does a Swift token file that is out of date.
- `typecheck` (`.github/workflows/ci.yml`): builds the tokens, then runs the TypeScript type check.
- `storybook-build` (`.github/workflows/ci.yml`): builds Storybook, so every story has to compile.
- `swift-test` (`.github/workflows/ci.yml`): builds and tests the Swift package on macOS.

## Storybook

Storybook is deployed to GitHub Pages on every push to `main`: https://robmcmanus.github.io/multi-brand-design-systems/

Run it locally with `npm run storybook --workspace=packages/design-system`.

## Releases

Versions are tagged on `main` and listed in [CHANGELOG.md](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, token rules and component rules.

## Licence

MIT. See [LICENSE](LICENSE).
