import Foundation
import Vision
import AppKit
let dir = CommandLine.arguments[1]
let files = try! FileManager.default.contentsOfDirectory(atPath: dir).filter{$0.hasSuffix(".jpg")}.sorted()
var out: [String:[Double]] = [:]
for f in files {
  let url = URL(fileURLWithPath: dir + "/" + f)
  let h = VNImageRequestHandler(url: url, options: [:])
  let face = VNDetectFaceRectanglesRequest()
  let sal = VNGenerateAttentionBasedSaliencyImageRequest()
  try? h.perform([face, sal])
  var fx = 0.5, fy = 0.4
  if let faces = face.results, !faces.isEmpty {
    // union of faces weighted by size; Vision origin is bottom-left
    var sw = 0.0, sx = 0.0, sy = 0.0
    for r in faces { let b = r.boundingBox; let w = Double(b.width*b.height); sw += w; sx += w*Double(b.midX); sy += w*Double(1 - b.midY) }
    fx = sx/sw; fy = sy/sw
    // include a bit of the saliency to keep couples centred
  } else if let o = sal.results?.first as? VNSaliencyImageObservation, let box = o.salientObjects?.first {
    fx = Double(box.boundingBox.midX); fy = Double(1 - box.boundingBox.midY)
  }
  out[f] = [fx, fy, Double(face.results?.count ?? 0)]
}
let d = try! JSONSerialization.data(withJSONObject: out)
print(String(data: d, encoding: .utf8)!)
