// Registers the brand fonts bundled with this package, so `Font.custom` can find them by family name.

import CoreText
import Foundation

public enum FolioFonts {
    /// Families bundled for Brand 2, by the names the tokens use.
    public static let brand2Families = ["DM Sans", "Barlow Condensed", "DM Mono"]

    /// Registers every bundled font for this process. Call it once at app launch,
    /// before any view uses a token font. Safe to call more than once.
    /// Returns the files that failed to register (empty on success).
    @discardableResult
    public static func register() -> [URL] {
        #if SWIFT_PACKAGE
        guard let directory = Bundle.module.url(forResource: "Fonts", withExtension: nil) else { return [] }
        return register(fontsIn: directory)
        #else
        return []
        #endif
    }

    /// Registers every .ttf and .otf file in a directory. Returns the files that failed.
    @discardableResult
    public static func register(fontsIn directory: URL) -> [URL] {
        let files = (try? FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)) ?? []
        return files
            .filter { ["ttf", "otf"].contains($0.pathExtension.lowercased()) }
            .sorted { $0.lastPathComponent < $1.lastPathComponent }
            .filter { !register(file: $0) }
    }

    private static func register(file url: URL) -> Bool {
        var error: Unmanaged<CFError>?
        if CTFontManagerRegisterFontsForURL(url as CFURL, .process, &error) { return true }
        let code = (error?.takeRetainedValue()).map { CFErrorGetCode($0) }
        return code == CTFontManagerError.alreadyRegistered.rawValue
    }
}
