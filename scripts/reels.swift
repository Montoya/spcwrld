// macOS only. Extract straight cuts from the documented recordings. No composited
// gameplay, drawn substitutes, interpolated frames or changes to the timing.
import AppKit
import AVFoundation

struct Reel: Decodable {
    let source: String?
    let fps: Double
    let runs: [[Double]]
    let excerpt: [Double]
    let additional: [[Double]]?
}
guard CommandLine.arguments.count > 1 else {
    fatalError("Usage: swift scripts/reels.swift /path/to/transfer.mp4 [reel names...]")
}
let json = try Data(contentsOf: URL(fileURLWithPath: "src/reels.json"))
let reels = try JSONDecoder().decode([String: Reel].self, from: json)
let source = AVURLAsset(url: URL(fileURLWithPath: CommandLine.arguments[1]))
let generator = AVAssetImageGenerator(asset: source)
let w = 224, h = 168, cols = 8
generator.requestedTimeToleranceBefore = CMTime(value: 1, timescale: 30)
generator.requestedTimeToleranceAfter = CMTime(value: 1, timescale: 30)
generator.maximumSize = CGSize(width: w, height: h)
let selected = CommandLine.arguments.dropFirst(2)
// For clean transfers run against the already trimmed demo file, e.g.
// swift scripts/reels.swift public/demos/zelda.mp4 zelda
let inputName = selected.first == "tv" ? "tv" :
    (["mother","zelda"].contains(selected.first ?? "") ? selected.first! + "96" : "vhs")
let output = URL(fileURLWithPath: "public/reels")
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true)
for name in reels.keys.sorted() where selected.isEmpty || selected.contains(name) || selected.first == "tv" {
    let reel = reels[name]!
    let capture = reel.source == "capture" && inputName == "vhs"
    if !capture && (reel.source ?? "vhs") != inputName { continue }
    // Later recordings use the same trimmed file as the live decoder.
    // The manifest specifies times in the original recording throughout.
    let frames: AVAssetImageGenerator
    if capture {
        let short = AVURLAsset(url:URL(fileURLWithPath:"public/demos/\(name).mp4"))
        frames = AVAssetImageGenerator(asset:short)
        frames.requestedTimeToleranceBefore = generator.requestedTimeToleranceBefore
        frames.requestedTimeToleranceAfter = generator.requestedTimeToleranceAfter
        frames.maximumSize = generator.maximumSize
    } else { frames = generator }
    func localTime(_ second:Double) -> Double {
        if !capture { return second }
        var cursor = 0.0
        for cut in [reel.excerpt]+(reel.additional ?? []) {
            if second >= cut[0] && second < cut[1] {return cursor + second - cut[0]}
            cursor += cut[1]-cut[0]
        }
        fatalError("Sample outside the clip for \(name)")
    }
    let times = reel.runs.flatMap { run -> [Double] in
        let start = localTime(run[0])
        return (0..<Int(run[1])).map { start + Double($0) / reel.fps }
    }
    let rows = (times.count + cols - 1) / cols
    let ctx = CGContext(data: nil, width: w * cols, height: h * rows,
                        bitsPerComponent: 8, bytesPerRow: 0,
                        space: CGColorSpace(name: CGColorSpace.sRGB)!,
                        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.interpolationQuality = .high
    for (i, sec) in times.enumerated() {
        let time = CMTime(seconds: sec, preferredTimescale: 600)
        let frame: (image:CGImage,actualTime:CMTime)
        do { frame = try await frames.image(at: time) }
        catch {
            FileHandle.standardError.write(Data("Failed at \(sec) in \(name) - \(error)\n".utf8))
            exit(1)
        }
        guard abs(frame.actualTime.seconds - sec) < 0.06 else { fatalError("Missed \(sec)") }
        ctx.draw(frame.image, in: CGRect(x: i % cols * w, y: (rows - 1 - i / cols) * h, width: w, height: h))
    }
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    let encoded = rep.representation(using: .jpeg, properties: [.compressionFactor: inputName.hasSuffix("96") ? 0.92 : 0.83])!
    try encoded.write(to: output.appendingPathComponent(name + ".jpg"))
    print(name, times.count, encoded.count)
}
