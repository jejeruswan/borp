// Usage: bay <routes.json> <outfile.jpg|.png> <widthPt> <heightPt> <scale> <centerLat> <centerLng> <spanLat> <muted 0|1> <points.json>
// One Apple Maps snapshot of the whole Bay Area for the profile, with no markers drawn on: the app places
// them itself (they're tappable and change with your surveys). points.json gets every trail's trailhead as
// 0–1 fractions of the image.
import AppKit
import MapKit

let a = CommandLine.arguments
let routes = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[1]))) as! [String: Any]
let out = a[2]
let w = Double(a[3])!, h = Double(a[4])!, scale = Double(a[5])!
let cLat = Double(a[6])!, cLng = Double(a[7])!, spanLat = Double(a[8])!, muted = a[9] == "1"
let spanLng = spanLat * (w / h) / cos(cLat * .pi / 180)

let opts = MKMapSnapshotter.Options()
opts.region = MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: cLat, longitude: cLng),
                                 span: MKCoordinateSpan(latitudeDelta: spanLat, longitudeDelta: spanLng))
opts.size = NSSize(width: w, height: h)
opts.appearance = NSAppearance(named: .aqua)
let cfg = MKStandardMapConfiguration(elevationStyle: .flat, emphasisStyle: muted ? .muted : .default)
cfg.pointOfInterestFilter = .excludingAll
cfg.showsTraffic = false
opts.preferredConfiguration = cfg

MKMapSnapshotter(options: opts).start { snap, err in
  guard let snap = snap else { print("ERR", err!); exit(1) }
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(w * scale), pixelsHigh: Int(h * scale), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = NSSize(width: w, height: h)
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  snap.image.draw(in: NSRect(x: 0, y: 0, width: w, height: h))
  NSGraphicsContext.restoreGraphicsState()
  var points: [String: [Double]] = [:]
  for (id, r) in routes {
    let s = (r as! [String: Any])["start"] as! [Double]
    let p = snap.point(for: CLLocationCoordinate2D(latitude: s[0], longitude: s[1]))
    points[id] = [((p.x / w) * 10000).rounded() / 10000, ((1 - p.y / h) * 10000).rounded() / 10000]
  }
  try! JSONSerialization.data(withJSONObject: points, options: [.sortedKeys]).write(to: URL(fileURLWithPath: a[10]))
  let isJpeg = out.hasSuffix(".jpg")
  try! rep.representation(using: isJpeg ? .jpeg : .png, properties: isJpeg ? [.compressionFactor: 0.8] : [:])!.write(to: URL(fileURLWithPath: out))
  print("ok", out)
  exit(0)
}
RunLoop.main.run()
