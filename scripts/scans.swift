// swift scripts/scans.swift <source-directory> [optional document prefix] [optional title keys...]
// The first coordinate is the long edge in the reference proof. Rectangles
// are x, y, width, height in proof pixels, measured from the top left.
// Nothing is drawn on the pictures. Crop directly from the higher-res page.
import AppKit
import PDFKit

let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let output = URL(fileURLWithPath: "public/screens", isDirectory: true)
let data = try Data(contentsOf: URL(fileURLWithPath: "scripts/scans.json"))
let sources = try JSONSerialization.jsonObject(with: data) as! [String:[Any]]
var docs = [String: PDFDocument]()
func raster(_ source: String, _ number: Int) throws -> CGImage {
    if ["plus", "joy"].contains(source) {
        let input = try Data(contentsOf: dir.appendingPathComponent("\(source)\(number).jpg"))
        return NSBitmapImageRep(data: input)!.cgImage!
    }
    if docs[source] == nil {
        docs[source] = PDFDocument(url: dir.appendingPathComponent(source + ".pdf"))
    }
    let page = docs[source]!.page(at: number-1)!
    let rect = page.bounds(for: .mediaBox)
    let scale = 2520 / max(rect.width, rect.height)
    let w = Int((rect.width*scale).rounded()), h = Int((rect.height*scale).rounded())
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0,
        space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.scaleBy(x: scale, y: scale)
    ctx.setFillColor(NSColor.white.cgColor)
    ctx.fill(rect)
    ctx.interpolationQuality = .high
    page.draw(with: .mediaBox, to: ctx)
    return ctx.makeImage()!
}
for key in sources.keys.sorted() {
    if CommandLine.arguments.count > 2 && !key.hasPrefix(CommandLine.arguments[2]) {continue}
    let proof = sources[key]!
    let crops = proof[1] as! [String:[[Int]]]
    let selected = CommandLine.arguments.dropFirst(3)
    if !selected.isEmpty && !selected.contains(where: { crops[$0] != nil }) { continue }
    try autoreleasepool {
        let parts = key.split(separator: "-")
        let image = try raster(String(parts[0]), Int(parts[1])!)
        let factor = CGFloat(max(image.width,image.height)) / CGFloat(proof[0] as! Int)
        for (title, sections) in crops where selected.isEmpty || selected.contains(title) {
            for (n, section) in sections.enumerated() {
                let r = section.map { CGFloat($0)*factor }
                let shot = image.cropping(to: CGRect(x:r[0],y:r[1],width:r[2],height:r[3]))!
                let jpg = NSBitmapImageRep(cgImage: shot).representation(using: .jpeg,
                    properties: [.compressionFactor: 0.88])!
                try jpg.write(to: output.appendingPathComponent("\(key)-\(title)\(n+1).jpg"))
            }
        }
    }
}
