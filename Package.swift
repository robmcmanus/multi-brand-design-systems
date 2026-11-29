// swift-tools-version: 5.9
// Swift package for the design system tokens. It lives at the repo root so apps can add
// this repository as a Swift Package Manager dependency. Sources are in packages/design-system-swift.

import PackageDescription

let package = Package(
    name: "FolioDesignSystem",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "FolioTokens", targets: ["FolioTokens"]),
    ],
    targets: [
        .target(
            name: "FolioTokens",
            path: "packages/design-system-swift/Sources/FolioTokens",
            resources: [.copy("Resources/Fonts")]
        ),
        .testTarget(
            name: "FolioTokensTests",
            dependencies: ["FolioTokens"],
            path: "packages/design-system-swift/Tests/FolioTokensTests"
        ),
    ]
)
