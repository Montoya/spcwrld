// Neutral poster frame for each additional TV monitor before playback.
// Reuse the sampled 1996 frames without seeking the full-length films.
import AppKit
let output = URL(fileURLWithPath: "public/screens")
let samples = ["bomb":[2,11,20,29,38,47,56,65],
               "gallery":Array(stride(from:0,to:80,by:5))]
for (key, indexes) in samples {
    let url = URL(fileURLWithPath:"public/reels/\(key).jpg")
    let sheet = NSBitmapImageRep(data:try Data(contentsOf:url))!.cgImage!
    for i in indexes {
        let frame = sheet.cropping(to:CGRect(x:i%8*224,y:i/8*168,width:224,height:168))!
        let encoded = NSBitmapImageRep(cgImage:frame).representation(using:.jpeg,
                            properties:[.compressionFactor:0.91])!
        try encoded.write(to:output.appendingPathComponent("tv-\(key)-\(i).jpg"))
    }
}
