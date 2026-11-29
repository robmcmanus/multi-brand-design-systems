// Hand-written support types for the generated Brand files.

import CoreGraphics
import SwiftUI

public extension Color {
    /// A colour from a 24-bit sRGB hex value, e.g. `Color(tokenHex: 0xF7CA42)`.
    init(tokenHex hex: UInt32, opacity: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: opacity
        )
    }
}

/// A length relative to the font size, as CSS `em`. Used for letter spacing.
public struct Em: Hashable, Sendable {
    public let value: CGFloat

    public init(_ value: CGFloat) {
        self.value = value
    }

    /// The length in points for text of the given size.
    public func points(atSize size: CGFloat) -> CGFloat {
        value * size
    }
}

/// A cubic Bézier easing curve, as CSS `cubic-bezier(x1, y1, x2, y2)`.
public struct CubicBezier: Hashable, Sendable {
    public let x1: Double
    public let y1: Double
    public let x2: Double
    public let y2: Double

    public init(_ x1: Double, _ y1: Double, _ x2: Double, _ y2: Double) {
        self.x1 = x1
        self.y1 = y1
        self.x2 = x2
        self.y2 = y2
    }

    /// A SwiftUI animation with this curve. Pair it with a duration token (seconds).
    public func animation(duration: Double) -> Animation {
        .timingCurve(x1, y1, x2, y2, duration: duration)
    }
}

/// A shadow of one or more layers, as a CSS `box-shadow`.
public struct TokenShadow: Sendable {
    public struct Layer: Sendable {
        public let x: CGFloat
        public let y: CGFloat
        /// CSS blur length. SwiftUI's shadow radius is about half of it.
        public let blur: CGFloat
        /// CSS spread. SwiftUI shadows have no spread, so `tokenShadow(_:)` ignores it.
        public let spread: CGFloat
        public let color: Color

        public init(x: CGFloat, y: CGFloat, blur: CGFloat, spread: CGFloat, color: Color) {
            self.x = x
            self.y = y
            self.blur = blur
            self.spread = spread
            self.color = color
        }

        /// True for a layer with no offset or blur, only spread: a CSS focus ring.
        /// Draw it as a stroke around the shape instead of a shadow.
        public var isRing: Bool {
            x == 0 && y == 0 && blur == 0 && spread > 0
        }
    }

    public let layers: [Layer]

    public init(_ layers: [Layer]) {
        self.layers = layers
    }
}

public extension View {
    /// Applies every layer of a shadow token. Ring layers (spread only) are skipped.
    func tokenShadow(_ shadow: TokenShadow) -> some View {
        shadow.layers.filter { !$0.isRing }.reduce(AnyView(self)) { view, layer in
            AnyView(view.shadow(color: layer.color, radius: layer.blur / 2, x: layer.x, y: layer.y))
        }
    }

    /// Letter spacing from an em token, for text of the given size.
    func tokenTracking(_ em: Em, size: CGFloat) -> some View {
        tracking(em.points(atSize: size))
    }
}

public extension Font {
    /// A font from token values. `relativeTo` makes it scale with Dynamic Type.
    /// The family must be bundled in the app and registered, or iOS falls back to the system font.
    static func token(
        family: String,
        size: CGFloat,
        weight: Font.Weight,
        relativeTo style: Font.TextStyle = .body
    ) -> Font {
        .custom(family, size: size, relativeTo: style).weight(weight)
    }
}
