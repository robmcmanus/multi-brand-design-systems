import FolioTokens
import SwiftUI
import XCTest

final class Brand2Tests: XCTestCase {
    func testAliasesResolveThroughTheTiers() {
        XCTAssertEqual(Brand2.Component.Button.Primary.background, Color(tokenHex: 0xF7CA42))
        XCTAssertEqual(Brand2.Semantic.Color.Background.canvas, Color(tokenHex: 0xF5F2EB))
        XCTAssertEqual(Brand2.Semantic.Color.Background.overlay, Color(tokenHex: 0x1C1C1C, opacity: 0x99 / 255))
    }

    func testDimensions() {
        XCTAssertEqual(Brand2.Component.Button.Primary.paddingX, 16)
        XCTAssertEqual(Brand2.Component.Button.Primary.borderRadius, 0)
        XCTAssertEqual(Brand2.Component.Chip.height, 32)
        XCTAssertEqual(Brand2.Semantic.Typography.Size._3xl, 40)
        XCTAssertEqual(Brand2.Semantic.Typography.LetterSpacing.label, Em(0.04))
    }

    func testTypeMotionAndShadow() {
        XCTAssertEqual(Brand2.Semantic.Typography.FontFamily.display, "Barlow Condensed")
        XCTAssertEqual(Brand2.Semantic.Typography.Weight.display, .bold)
        XCTAssertEqual(Brand2.Semantic.Motion.Duration.fast, 0.1)
        XCTAssertEqual(Brand2.Semantic.Motion.Easing.default, CubicBezier(0, 0, 0.58, 1))
        XCTAssertEqual(Brand2.Semantic.Shadow.md.layers.count, 2)
        XCTAssertTrue(Brand2.Semantic.Shadow.focus.layers[0].isRing)
    }
}
