/**
 * Builds a Swift file of tokens for one brand, for SwiftUI apps.
 * The repo stays the source of truth; the Swift file is generated and committed
 * so Swift Package Manager can use it straight from git.
 *
 * Usage:  node scripts/build-swift-tokens.mjs 2      (brand 1 | 2 | 3)
 *         node scripts/build-swift-tokens.mjs 2 --check   (fail if the committed file is out of date)
 * Output: ../design-system-swift/Sources/FolioTokens/Generated/Brand{n}.swift
 *
 * Shape: Brand2.Primitive.*, Brand2.Semantic.*, Brand2.Component.*
 *   color.action.background        → Brand2.Semantic.Color.Action.background
 *   component.button.primary.border → Brand2.Component.Button.Primary.border
 * Aliases stay aliases: a semantic token refers to its primitive in Swift, so the
 * three tiers read the same in code, CSS and Figma.
 *
 * Conversions:
 *   color        → SwiftUI.Color (sRGB)
 *   dimension    → CGFloat points (px), or Em for em values (letter spacing)
 *   fontWeight   → Font.Weight
 *   fontFamily   → String, the bare family name ($extensions.figma.fontFamily)
 *   number       → Double
 *   duration     → Double, in seconds
 *   cubicBezier  → CubicBezier (CSS keywords converted to control points)
 *   shadow       → TokenShadow (CSS layers; blur converted to SwiftUI radius at use)
 *   other        → String
 *
 * Not covered: brand-3-light.json overrides (Brand 3 light mode).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tokens = (p) => JSON.parse(fs.readFileSync(path.join(root, 'tokens', p), 'utf8'))

const brand = process.argv[2]
const check = process.argv.includes('--check')
if (!['1', '2', '3'].includes(brand)) {
  console.error('Usage: node scripts/build-swift-tokens.mjs <1|2|3> [--check]')
  process.exit(1)
}

// Same component sets as build-figma-tokens.mjs.
const CORE = ['button', 'input', 'select', 'radio', 'tabs', 'link', 'nav', 'typography', 'badge', 'card', 'accordion', 'chip']
const COMPONENTS = {
  1: [...CORE, 'list', 'case-study-metadata', 'figure', 'toc', 'callout', 'code-block', 'pagination'],
  2: CORE,
  3: CORE,
}

const EASING = {
  linear: [0, 0, 1, 1],
  ease: [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

const WEIGHTS = { 100: 'ultraLight', 200: 'thin', 300: 'light', 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold', 800: 'heavy', 900: 'black' }

const SWIFT_KEYWORDS = new Set([
  'associatedtype', 'class', 'deinit', 'enum', 'extension', 'fileprivate', 'func', 'import', 'init', 'inout',
  'internal', 'let', 'open', 'operator', 'private', 'protocol', 'public', 'rethrows', 'static', 'struct',
  'subscript', 'typealias', 'var', 'break', 'case', 'continue', 'default', 'defer', 'do', 'else', 'fallthrough',
  'for', 'guard', 'if', 'in', 'repeat', 'return', 'switch', 'where', 'while', 'as', 'catch', 'false', 'is', 'nil',
  'super', 'self', 'Self', 'throw', 'throws', 'true', 'try', 'Type', 'Protocol',
])

function merge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (a[k] && typeof a[k] === 'object' && typeof v === 'object' && !('$value' in v)) merge(a[k], v)
    else a[k] = v
  }
  return a
}

const words = (key) => key.split(/[^A-Za-z0-9]+/).filter(Boolean)
const lowerCamel = (key) => words(key).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('')
const upperCamel = (key) => words(key).map((w) => w[0].toUpperCase() + w.slice(1)).join('')
const lead = (name) => (/^[0-9]/.test(name) ? `_${name}` : name)
const typeName = (key) => lead(upperCamel(key))
const memberName = (key) => lead(lowerCamel(key))
const declName = (key) => {
  const n = memberName(key)
  return SWIFT_KEYWORDS.has(n) ? `\`${n}\`` : n
}

// ---- Load the three tiers ------------------------------------------------

const TIERS = [
  { name: 'Primitive', prefix: [], tree: merge(tokens('primitives/global.json'), tokens(`primitives/brand-${brand}.json`)) },
  { name: 'Semantic', prefix: [], tree: tokens(`semantic/brand-${brand}.json`) },
  {
    name: 'Component',
    prefix: ['component'],
    tree: COMPONENTS[brand].reduce((acc, c) => merge(acc, tokens(`component/${c}.json`).component), {}),
  },
]

// path "color.action.background" → { tier, keys, token }
const index = new Map()
for (const tier of TIERS) {
  ;(function walk(node, keys) {
    for (const [key, val] of Object.entries(node)) {
      if (key.startsWith('$') || !val || typeof val !== 'object') continue
      if ('$value' in val) {
        const full = [...tier.prefix, ...keys, key].join('.')
        if (index.has(full)) throw new Error(`Token path "${full}" is defined twice`)
        index.set(full, { tier, keys: [...keys, key], token: val })
      } else walk(val, [...keys, key])
    }
  })(tier.tree, [])
}

const namespace = `Brand${brand}`
const swiftRef = ({ tier, keys }) =>
  [namespace, tier.name, ...keys.slice(0, -1).map(typeName), memberName(keys.at(-1))].join('.')

const aliasOf = (value) => (typeof value === 'string' ? value.match(/^\{([^}]+)\}$/)?.[1] : undefined)

function resolve(full, seen = []) {
  if (seen.includes(full)) throw new Error(`Alias loop: ${[...seen, full].join(' → ')}`)
  const entry = index.get(full)
  if (!entry) throw new Error(`Unknown token "${full}"${seen.length ? ` (referenced from ${seen.at(-1)})` : ''}`)
  const target = aliasOf(entry.token.$value)
  return target ? resolve(target, [...seen, full]) : entry
}

// ---- Value conversion ----------------------------------------------------

const num = (n) => {
  const s = String(Math.round(n * 10000) / 10000)
  return s.includes('.') || s.includes('e') ? s : `${s}`
}
const float = (n) => (Number.isInteger(n) ? `${n}` : num(n))

function color(str) {
  let m = str.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i)
  if (m) {
    const alpha = m[2] ? parseInt(m[2], 16) / 255 : 1
    return alpha === 1 ? `SwiftUI.Color(tokenHex: 0x${m[1].toUpperCase()})` : `SwiftUI.Color(tokenHex: 0x${m[1].toUpperCase()}, opacity: ${num(alpha)})`
  }
  m = str.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i)
  if (m) {
    const hex = [m[1], m[2], m[3]].map((c) => Number(c).toString(16).padStart(2, '0')).join('').toUpperCase()
    const alpha = m[4] === undefined ? 1 : Number(m[4])
    return alpha === 1 ? `SwiftUI.Color(tokenHex: 0x${hex})` : `SwiftUI.Color(tokenHex: 0x${hex}, opacity: ${num(alpha)})`
  }
  throw new Error(`Unsupported colour "${str}"`)
}

function dimension(str) {
  const m = String(str).match(/^(-?[\d.]+)(px|em|rem)?$/)
  if (!m) throw new Error(`Unsupported dimension "${str}"`)
  const n = Number(m[1])
  if (m[2] === 'em') return { type: 'FolioTokens.Em', value: `FolioTokens.Em(${float(n)})` }
  if (m[2] === 'rem') return { type: 'CoreGraphics.CGFloat', value: float(n * 16) }
  return { type: 'CoreGraphics.CGFloat', value: float(n) }
}

const splitTopLevel = (str) => {
  const parts = []
  let depth = 0
  let cur = ''
  for (const ch of str) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

function shadow(str) {
  const layers = splitTopLevel(str).map((layer) => {
    const colourMatch = layer.match(/(rgba?\([^)]*\)|#[0-9a-f]{6,8})/i)
    if (!colourMatch) throw new Error(`Shadow layer without a colour: "${layer}"`)
    if (/\binset\b/.test(layer)) throw new Error(`Inset shadows are not supported: "${layer}"`)
    const lengths = layer.replace(colourMatch[0], '').trim().split(/\s+/).map((v) => Number(v.replace('px', '')))
    const [x = 0, y = 0, blur = 0, spread = 0] = lengths
    return `.init(x: ${float(x)}, y: ${float(y)}, blur: ${float(blur)}, spread: ${float(spread)}, color: ${color(colourMatch[0])})`
  })
  return `FolioTokens.TokenShadow([${layers.join(', ')}])`
}

function easing(value) {
  let points = Array.isArray(value) ? value : undefined
  if (!points) {
    const m = String(value).match(/cubic-bezier\(([^)]+)\)/)
    points = m ? m[1].split(',').map(Number) : EASING[value]
  }
  if (!points || points.length !== 4) throw new Error(`Unknown easing "${value}"`)
  return `FolioTokens.CubicBezier(${points.map(float).join(', ')})`
}

// Swift type and expression for a token's own (non-alias) value.
function literal(token, full) {
  const { $type: type, $value: value } = token
  switch (type) {
    case 'color':
      return { type: 'SwiftUI.Color', value: color(value) }
    case 'dimension':
      return dimension(value)
    case 'fontWeight':
      if (!WEIGHTS[value]) throw new Error(`Unsupported font weight ${value} at ${full}`)
      return { type: 'SwiftUI.Font.Weight', value: `.${WEIGHTS[value]}` }
    case 'fontFamily': {
      const family = token.$extensions?.figma?.fontFamily ?? String(value).split(',')[0].replace(/['"]/g, '').trim()
      return { type: 'Swift.String', value: JSON.stringify(family) }
    }
    case 'number':
      return { type: 'Swift.Double', value: float(value) }
    case 'duration': {
      const m = String(value).match(/^([\d.]+)(ms|s)$/)
      if (!m) throw new Error(`Unsupported duration "${value}" at ${full}`)
      return { type: 'Swift.Double', value: float(m[2] === 'ms' ? Number(m[1]) / 1000 : Number(m[1])) }
    }
    case 'cubicBezier':
      return { type: 'FolioTokens.CubicBezier', value: easing(value) }
    case 'shadow':
      return { type: 'FolioTokens.TokenShadow', value: shadow(value) }
    case 'other':
      return { type: 'Swift.String', value: JSON.stringify(String(value)) }
    default:
      throw new Error(`Unsupported $type "${type}" at ${full}`)
  }
}

const typeCache = new Map()
function swiftType(full) {
  if (!typeCache.has(full)) {
    const base = resolve(full)
    typeCache.set(full, literal(base.token, full).type)
  }
  return typeCache.get(full)
}

// ---- Emit -----------------------------------------------------------------

const lines = []
const out = (depth, text = '') => lines.push(text ? '    '.repeat(depth) + text : '')
const doc = (depth, text) => {
  if (!text) return
  for (const line of String(text).split('\n')) out(depth, `/// ${line}`.trimEnd())
}

let count = 0
function emitGroup(node, keys, tier, depth) {
  const entries = Object.entries(node).filter(([k, v]) => !k.startsWith('$') && v && typeof v === 'object')
  const isToken = (v) => '$value' in v
  entries.forEach(([key, val], i) => {
    if (i && !(isToken(val) && isToken(entries[i - 1][1]))) out(depth)
    if ('$value' in val) {
      const full = [...tier.prefix, ...keys, key].join('.')
      const alias = aliasOf(val.$value)
      const type = swiftType(full)
      let value
      let note = val.$description
      if (alias) {
        const target = index.get(alias) ?? resolve(alias)
        if (swiftType(alias) !== type) throw new Error(`Type mismatch: ${full} → ${alias}`)
        value = swiftRef(target)
        note = [note, `Alias of \`${alias}\`.`].filter(Boolean).join('\n')
      } else value = literal(val, full).value
      doc(depth, note)
      out(depth, `public static let ${declName(key)}: ${type} = ${value}`)
      count++
    } else {
      doc(depth, val.$description)
      out(depth, `public enum ${typeName(key)} {`)
      emitGroup(val, [...keys, key], tier, depth + 1)
      out(depth, '}')
    }
  })
}

out(0, `// Brand${brand}.swift`)
out(0, '// Generated by packages/design-system/scripts/build-swift-tokens.mjs from the token JSON.')
out(0, '// Do not edit by hand: change the tokens, then run `npm run tokens:swift --workspace=packages/design-system`.')
out(0)
out(0, 'import CoreGraphics')
out(0, 'import SwiftUI')
out(0)
doc(0, tokens(`semantic/brand-${brand}.json`).$description)
out(0, `public enum ${namespace} {`)
TIERS.forEach((tier, i) => {
  if (i) out(1)
  doc(1, {
    Primitive: 'Raw values. Do not use these in views; use Semantic or Component tokens.',
    Semantic: 'Purpose-based tokens. This is the layer views use.',
    Component: 'Tokens scoped to a component. Use these when building that component.',
  }[tier.name])
  out(1, `public enum ${tier.name} {`)
  emitGroup(tier.tree, [], tier, 2)
  out(1, '}')
})
out(0, '}')
out(0)

const text = lines.join('\n')
const outFile = path.resolve(root, '..', 'design-system-swift', 'Sources', 'FolioTokens', 'Generated', `Brand${brand}.swift`)
const rel = path.relative(path.resolve(root, '..', '..'), outFile)

if (check) {
  const current = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : ''
  if (current !== text) {
    console.error(`${rel} is out of date. Run: npm run tokens:swift --workspace=packages/design-system`)
    process.exit(1)
  }
  console.log(`Brand ${brand} → ${rel} is up to date (${count} tokens)`)
} else {
  fs.mkdirSync(path.dirname(outFile), { recursive: true })
  fs.writeFileSync(outFile, text)
  console.log(`Brand ${brand} → ${rel} (${count} tokens)`)
}
