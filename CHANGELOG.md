# Changelog

All notable changes to the design system are recorded here. Versions follow [semantic versioning](https://semver.org): major for breaking changes (including renaming or removing a token), minor for additions, patch for fixes.

## Unreleased

### Added
- `Card` component with `movie`, `cinema` and `session` variants, matching the Card component set in the Figma file. Built on the `component/card` tokens, with `Tag` for session times and a slot for a full-width `Button`. Stories under Components/Card.
- Swift package `FolioTokens` with Brand 2 tokens for SwiftUI, generated from the token JSON by `scripts/build-swift-tokens.mjs` (`npm run tokens:swift`). Keeps the three tiers and aliases: `Brand2.Primitive`, `Brand2.Semantic`, `Brand2.Component`.
- Brand 2 fonts bundled in the Swift package (DM Sans variable, Barlow Condensed SemiBold and Bold, DM Mono Regular, all SIL OFL 1.1), registered with `FolioFonts.register()`.
- CI: `build-tokens` fails when the committed Swift file is out of date; new `swift-test` check builds and tests the package on macOS.

## 1.0.0 — 2026-10-24

First tagged release.

### Brands and themes
- Brand 1: light, indigo, Inter.
- Brand 2: light, yellow, red and blue, DM Sans, Barlow Condensed and DM Mono.
- Brand 3: dark by default, with a light mode (`data-theme="light"`), cyan and purple, Space Grotesk.
- Brand switching through `data-brand` on `<html>`.

### Tokens
- Three tiers: primitives, semantic and component, authored in the W3C Design Tokens format and built with Style Dictionary.
- Role-based radius tokens (`border-radius.control` and `border-radius.container`) alongside the base radius scale.
- Component tokens for button, input, select, tabs, link, badge and tag, nav, accordion, list, card, radio, typography, case study metadata, figure, table of contents, callout and pull quote, code block and pagination.
- Figma variable collections mirror the repo by name: `Brand N / Primitives`, `Brand N / Semantic` and `Brand 3 Light / Semantic`.

### Components (code)
- Button, Input, Select, Tabs, Link, Tag, Accordion and Site Header, each with Storybook stories and keyboard and focus support.

### Components (Figma only, not yet in code)
- Lists (resume, links, case studies), Prose, Case study metadata, Figure, Table of contents, Callout, Pull quote, Code block and Pagination.

### Tooling
- GitHub Actions: `build-tokens`, `typecheck` and `storybook-build` are required checks on `main`.
- Storybook deployed to GitHub Pages on every push to `main`.

### Known gaps
- Brand 3 light values have not been through a full contrast audit.
- Code Connect mappings and the Figma to code parity check are not set up yet.
- The design system is not published as a package. Apps in this repository use it through the workspace.
