// Export short, unretimed excerpts, including the original broadcast mixes.
// scripts/broadcast.mjs sound can also taper edits on existing MP4s.
import AVFoundation
import Foundation

struct Entry: Decodable {
    let source: String?
    let excerpt: [Double]
    var input: String? = nil
    var matte: [Double]? = nil
    var additional: [[Double]]? = nil
    var silent: Bool? = nil
    var renderWidth: Double? = nil
}
guard CommandLine.arguments.count > 2 else {
    fatalError("Usage: swift scripts/excerpts.swift /path/to/transfer.mp4 /path/to/tv.mp4 [names...]")
}
let json = try Data(contentsOf: URL(fileURLWithPath: "src/reels.json"))
var reels = try JSONDecoder().decode([String: Entry].self, from: json)
// This angled shot of the cabinet belongs only in the source viewer.
reels["bass-report"] = Entry(source: "tv", excerpt: [681.5,689.75])
reels["floor-previews"] = Entry(source: "tv", excerpt: [626.5,657.0])
let inputs = CommandLine.arguments[1...2].map { AVURLAsset(url: URL(fileURLWithPath: $0)) }
let directory = URL(fileURLWithPath: "public/demos")
let fm = FileManager.default
try fm.createDirectory(at: directory, withIntermediateDirectories: true)
let selected = CommandLine.arguments.dropFirst(3)
for name in reels.keys.sorted() where selected.isEmpty || selected.contains(name) {
    var entry = reels[name]!
    // The CRT timeline is a separate edit built by scripts/mother.mjs.
    if name == "mother" { entry = Entry(source:"mother96", excerpt:[0,1.93], silent:true) }
    // scripts/broadcast.mjs, scripts/retail.mjs and scripts/vscollection.mjs handle these transfers.
    if entry.source == "stadium" || ["vgl","vgl-sfc","tetris","vs-review"].contains(entry.input ?? "") { continue }
    var media: AVAsset = inputs[entry.source == "tv" ? 1 : 0]
    let clean = entry.source == "zelda96" || entry.source == "mother96"
    let wide = entry.source == "zelda96"
    if let input = entry.input {
        let dir = inputs[0].url.deletingLastPathComponent()
        media = AVURLAsset(url: dir.appendingPathComponent("sw-xfer-\(input).mp4"))
    } else if clean {
        // Keep the two independent transfers beside the Nintendo tape.
        let dir = inputs[0].url.deletingLastPathComponent()
        media = AVURLAsset(url: dir.appendingPathComponent("sw-\(name)-96.mp4"))
    }
    func range(_ clip:[Double]) -> CMTimeRange {
        let time = clip.map { CMTime(seconds:$0,preferredTimescale:600) }
        return CMTimeRange(start:time[0],end:time[1])
    }
    var interval = range(entry.excerpt)
    if entry.additional != nil || entry.silent == true {
        let edit = AVMutableComposition()
        let types: [AVMediaType] = entry.silent == true ? [.video] : [.video, .audio]
        for type in types {
            let destination = edit.addMutableTrack(withMediaType:type,preferredTrackID:kCMPersistentTrackID_Invalid)!
            let source = try await media.loadTracks(withMediaType:type)[0]
            var cursor = CMTime.zero
            for clip in [entry.excerpt]+(entry.additional ?? []) {
                let part = range(clip)
                try destination.insertTimeRange(part,of:source,at:cursor)
                cursor = CMTimeAdd(cursor,part.duration)
            }
            interval = CMTimeRange(start:.zero,duration:cursor)
        }
        media = edit
    }
    let preset = clean || entry.input != nil ? AVAssetExportPresetHighestQuality : AVAssetExportPresetMediumQuality
    guard let session = AVAssetExportSession(asset: media, presetName: preset) else {
        fatalError("Cannot encode \(name)")
    }
    session.timeRange = interval
    if wide || entry.matte != nil {
        // Only crop the black side / overscan borders. The four values give
        // the left and top edges and width and height of the active picture.
        let track = try await media.loadTracks(withMediaType: .video)[0]
        let size = try await track.load(.naturalSize)
        let bounds = entry.matte ?? [240,0,1440,1080]
        let area = CGRect(x:bounds[0],y:bounds[1],width:bounds[2],height:bounds[3])
        precondition(CGRect(origin:.zero,size:size).contains(area))
        let scale = entry.renderWidth.map { CGFloat($0)/area.width } ?? (wide ? CGFloat(2.0/3.0) : CGFloat(1))
        let trim = AVMutableVideoComposition()
        trim.renderSize = CGSize(width:area.width*scale,height:2*(area.height*scale/2).rounded())
        trim.frameDuration = CMTime(value:1,timescale:30)
        let cut = AVMutableVideoCompositionInstruction()
        cut.timeRange = session.timeRange
        let layer = AVMutableVideoCompositionLayerInstruction(assetTrack:track)
        let transform = CGAffineTransform(scaleX:scale,y:scale).translatedBy(x:-area.minX,y:-area.minY)
        layer.setTransform(transform,at:.zero)
        cut.layerInstructions = [layer]
        trim.instructions = [cut]
        session.videoComposition = trim
    }
    session.shouldOptimizeForNetworkUse = true
    let temp = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString+".mp4")
    try await session.export(to: temp, as: .mp4)
    let check = AVURLAsset(url: temp)
    let duration = try await check.load(.duration).seconds
    let sound = try await check.loadTracks(withMediaType: .audio)
    let picture = try await check.loadTracks(withMediaType: .video)
    guard sound.count == (entry.silent == true ? 0 : 1) && picture.count == 1 && abs(duration - session.timeRange.duration.seconds) < 0.1 else {
        fatalError("Unexpected track count or duration in \(name)")
    }
    let size = try await picture[0].load(.naturalSize)
    let folder = ["bass-report","floor-previews","mother"].contains(name) ? URL(fileURLWithPath:"public/references") : directory
    let output = folder.appendingPathComponent(name+".mp4")
    let data = try Data(contentsOf: temp)
    try data.write(to: output, options: .atomic)
    try fm.removeItem(at: temp)
    print(name, size, duration, data.count)
}
