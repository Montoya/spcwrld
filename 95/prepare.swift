// macOS, Swift 6 and FFmpeg with libx264. Set FFMPEG if it's not on PATH.
// Run from the repository root, e.g.
// swift 95/prepare.swift input.mp4 642.25 8 95/media/mario 0.125 0 0.75 1
// swift 95/prepare.swift input.frames 12 5 95/media/preview
// swift 95/prepare.swift --sheets 95/media/*.mp4
// --sheets preserves the encoded clips. Gallery-only *-tv cuts have no CRTs.
// Each .frames line is the reel time in seconds, a space, then a base64 JPEG.
// The optional normalized crop x, y, width, height (origin at the upper left)
// fills a 4:3 TV. Omit it for a centered 4:3 crop.
import AVFoundation
import Foundation

let usage = """
Usage: swift 95/prepare.swift INPUT.mp4|INPUT.frames START DURATION OUTPUT_BASE [X Y WIDTH HEIGHT]
       swift 95/prepare.swift --sheets CLIP.mp4 [CLIP.mp4 ...]
"""
let fps = 24
struct Failure: Error, CustomStringConvertible {
    let description: String
    init(_ message: String) { description = message }
}

func ffmpeg(_ args: [String], input: ((FileHandle) throws -> Void)? = nil) throws {
    let env = ProcessInfo.processInfo.environment
    let candidate = env["FFMPEG"] ?? "ffmpeg"
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/usr/bin/env")
    process.arguments = [candidate, "-v", "error", "-nostdin", "-y"] + args
    let pipe = Pipe()
    if input != nil { process.standardInput = pipe }
    try process.run()
    if let send = input {
        let writer = pipe.fileHandleForWriting
        do {
            try send(writer)
            try writer.close()
        } catch {
            try? writer.close()
            process.waitUntilExit()
            throw error
        }
    }
    process.waitUntilExit()
    guard process.terminationStatus == 0 else {
        throw Failure("FFmpeg failed. Set FFMPEG to an executable with libx264 support.")
    }
}

// Index timestamps and file positions instead of decoding the whole reel per cut.
func sendFrames(_ url: URL, start: Double, count: Int, into pipe: FileHandle) throws {
    let source = try FileHandle(forReadingFrom: url)
    defer { try? source.close() }
    guard let file = fopen(url.path, "r") else { throw Failure("Cannot open \(url.path)") }
    var line: UnsafeMutablePointer<CChar>?
    var capacity = 0
    defer { free(line); fclose(file) }
    var index: [(time: Double, offset: UInt64, length: Int)] = []
    var position: UInt64 = 0
    while true {
        let length = getline(&line, &capacity, file)
        if length < 0 { break }
        defer { position += UInt64(length) }
        if length == 1 && line![0] == 10 { continue }
        var end: UnsafeMutablePointer<CChar>?
        let time = strtod(line!, &end)
        let prefix = end! - line! + 1
        guard prefix > 1, prefix < length, end!.pointee == 32, time.isFinite else {
            throw Failure("Invalid timestamp near byte \(position) in \(url.path).")
        }
        index.append((time, position + UInt64(prefix), length - prefix))
    }
    index.sort { $0.time < $1.time }
    guard let first = index.first, let last = index.last,
          start + Double(count) / Double(fps) > first.time, start <= last.time else {
        throw Failure("No frames at the requested reel time.")
    }
    var cursor = 0, previous = -1
    var jpeg = Data()
    for i in 0..<count {
        let target = start + Double(i) / Double(fps)
        while cursor + 1 < index.count,
              index[cursor + 1].time - target <= target - index[cursor].time {
            cursor += 1
        }
        if cursor != previous {
            let row = index[cursor]
            try source.seek(toOffset: row.offset)
            guard let data = try source.read(upToCount: row.length),
                  let image = Data(base64Encoded: data, options: .ignoreUnknownCharacters),
                  image.starts(with: [0xff, 0xd8]) else {
                throw Failure("Invalid JPEG at \(row.time)s.")
            }
            jpeg = image
            previous = cursor
        }
        try pipe.write(contentsOf: jpeg)
    }
}

func cropFilter(_ args: [String]) throws -> String {
    if args.isEmpty { return "crop=w='min(iw,ih*4/3)':h='min(ih,iw*3/4)':exact=1" }
    let a = args.compactMap(Double.init)
    guard a.count == 4, a.allSatisfy({ (0...1).contains($0) }),
          a[2] > 0, a[3] > 0, a[0] + a[2] <= 1, a[1] + a[3] <= 1 else {
        throw Failure("Crop must be a positive rectangle inside the unit square.")
    }
    return "crop=w=iw*\(a[2]):h=ih*\(a[3]):x=iw*\(a[0]):y=ih*\(a[1]):exact=1"
}

// Match the 1996 sampler in scripts/samples.mjs. FFmpeg's fps filter rounds
// to the nearest frame. Ignore unused cells at the end of the last row.
func sheets(for movie: URL, base: URL, duration: CMTime, temp: URL) throws {
    guard !base.lastPathComponent.hasSuffix("-tv") else { return }
    let rate = 8
    let count = Int(CMTimeConvertScale(duration, timescale: Int32(rate), method: .roundHalfAwayFromZero).value)
    guard count > 0 else { throw Failure("No samples for \(movie.lastPathComponent)") }
    let desktop = temp.appendingPathComponent("desktop.jpg")
    let mobile = temp.appendingPathComponent("mobile.jpg")
    let filter = "fps=\(rate),scale=224:168:flags=lanczos,tile=8x\((count + 7) / 8)"
    try ffmpeg(["-i", movie.path, "-vf", filter, "-frames:v", "1", "-q:v", "3", desktop.path])
    try ffmpeg(["-i", desktop.path, "-vf", "scale=768:-1:flags=area", "-frames:v", "1", "-q:v", "5", mobile.path])

    let folder = base.deletingLastPathComponent().appendingPathComponent("mobile", isDirectory: true)
    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    let jpg = base.appendingPathExtension("jpg")
    try Data(contentsOf: desktop).write(to: jpg, options: .atomic)
    try Data(contentsOf: mobile).write(to: folder.appendingPathComponent(jpg.lastPathComponent), options: .atomic)
    let metadata = "{\"fps\":\(rate),\"count\":\(count)}\n"
    try metadata.write(to: base.appendingPathExtension("json"), atomically: true, encoding: .utf8)
    print("\(base.lastPathComponent) • \(count) frames at \(rate) fps")
}

func prepare(_ args: [String]) async throws {
    let files = FileManager.default
    let temp = files.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    try files.createDirectory(at: temp, withIntermediateDirectories: false)
    defer { try? files.removeItem(at: temp) }
    if args.count >= 3, args[1] == "--sheets" {
        for path in args.dropFirst(2) {
            let movie = URL(fileURLWithPath: path)
            guard movie.pathExtension.lowercased() == "mp4" else { throw Failure(usage) }
            let duration = try await AVURLAsset(url: movie).load(.duration)
            try sheets(for: movie, base: movie.deletingPathExtension(), duration: duration, temp: temp)
        }
        return
    }
    guard args.count == 5 || args.count == 9,
          let start = Double(args[2]), start.isFinite, start >= 0,
          let length = Double(args[3]), length >= 1 / Double(fps),
          let count = Int(exactly: (length * Double(fps)).rounded()),
          !args[4].isEmpty else { throw Failure(usage) }
    let source = URL(fileURLWithPath: args[1])
    let base = URL(fileURLWithPath: args[4])
    let output = base.appendingPathExtension("mp4")
    guard source.resolvingSymlinksInPath() != output.resolvingSymlinksInPath() else {
        throw Failure("Choose an output base different from the source.")
    }
    let crop = try cropFilter(Array(args.dropFirst(5)))
    let movie = temp.appendingPathComponent("cut.mp4")
    let encode = [
        "-an", "-sn", "-map", "0:v:0", "-map_metadata", "-1", "-frames:v", String(count),
        "-vf", "fps=\(fps),\(crop),scale=384:288:flags=lanczos,setsar=1",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-maxrate", "380k",
        "-bufsize", "760k", "-g", "48", "-movflags", "+faststart", movie.path
    ]
    if source.pathExtension.lowercased() == "frames" {
        try ffmpeg(["-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "pipe:0"] + encode) {
            try sendFrames(source, start: start, count: count, into: $0)
        }
    } else {
        try ffmpeg(["-ss", String(start), "-i", source.path] + encode)
    }

    let clip = AVURLAsset(url: movie)
    let (duration, tracks) = try await clip.load(.duration, .tracks)
    guard tracks.count == 1, tracks[0].mediaType == .video,
          try await tracks[0].load(.naturalSize) == CGSize(width: 384, height: 288),
          abs(duration.seconds - length) <= 1 / Double(fps) else {
        throw Failure("Unexpected track count, size or duration (\(duration.seconds)s). Check the requested cut.")
    }
    let mp4 = try Data(contentsOf: movie, options: .mappedIfSafe)
    try files.createDirectory(at: base.deletingLastPathComponent(), withIntermediateDirectories: true)
    try sheets(for: movie, base: base, duration: duration, temp: temp)
    try mp4.write(to: output, options: .atomic)
    print("\(args[4]) • \(duration.seconds)s • MP4 \(mp4.count) bytes")
}

signal(SIGPIPE, SIG_IGN)
do {
    try await prepare(CommandLine.arguments)
} catch {
    FileHandle.standardError.write(Data("prepare: \(error)\n".utf8))
    exit(1)
}
