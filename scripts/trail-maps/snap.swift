// Usage: snap <routes.json> <id> <outfile.png|.jpg> <widthPt> <heightPt> <scale> <pad> <muted 0|1> [lineWidthPt] [routeAlpha] [points.json]
// routeAlpha < 1 draws a faint route (the session map traces the walked part over it). points.json gets the
// longest route line from the trailhead, as 0–1 fractions of the image, for the walk animation.
// routes.json: { id: { "lines": [[[lat,lng],...],...], "start": [lat,lng] } }
import AppKit
import MapKit

let a = CommandLine.arguments
let routes = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[1]))) as! [String: Any]
let r = routes[a[2]] as! [String: Any]
let lines = (r["lines"] as! [[[Double]]]).map { $0.map { CLLocationCoordinate2D(latitude: $0[0], longitude: $0[1]) } }
let start = (r["start"] as! [Double])
let startC = CLLocationCoordinate2D(latitude: start[0], longitude: start[1])
let out = a[3]
let w = Double(a[4])!, h = Double(a[5])!, scale = Double(a[6])!, pad = Double(a[7])!, muted = a[8] == "1"

// Fit the route into the frame (with padding), keeping the frame's aspect ratio
let all = lines.flatMap { $0 }
var minLat = all.map(\.latitude).min()!, maxLat = all.map(\.latitude).max()!
var minLng = all.map(\.longitude).min()!, maxLng = all.map(\.longitude).max()!
let cLat = (minLat + maxLat) / 2, cLng = (minLng + maxLng) / 2
let cosLat = cos(cLat * .pi / 180)
var spanLat = (maxLat - minLat), spanLngAdj = (maxLng - minLng) * cosLat
let aspect = w / h
if spanLngAdj / max(spanLat, 1e-9) > aspect { spanLat = spanLngAdj / aspect } else { spanLngAdj = spanLat * aspect }
spanLat *= (1 + pad); spanLngAdj *= (1 + pad)
let minSpan = Double(r["minSpan"] as? Double ?? 0.004)
if spanLat < minSpan { spanLat = minSpan; spanLngAdj = minSpan * aspect }

let opts = MKMapSnapshotter.Options()
opts.region = MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: cLat, longitude: cLng),
                                 span: MKCoordinateSpan(latitudeDelta: spanLat, longitudeDelta: spanLngAdj / cosLat))
// Size in points; the snapshot redraws crisply at whatever scale it's drawn into
opts.size = NSSize(width: w, height: h)
opts.appearance = NSAppearance(named: .aqua)
let cfg = MKStandardMapConfiguration(elevationStyle: .flat, emphasisStyle: muted ? .muted : .default)
cfg.pointOfInterestFilter = .excludingAll
cfg.showsTraffic = false
opts.preferredConfiguration = cfg

let snapper = MKMapSnapshotter(options: opts)
snapper.start { snap, err in
  guard let snap = snap else { print("ERR", err!); exit(1) }
  let img = snap.image
  let px = NSSize(width: w * scale, height: h * scale)
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(px.width), pixelsHigh: Int(px.height), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = NSSize(width: w, height: h) // points, so everything below draws at `scale`
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  img.draw(in: NSRect(x: 0, y: 0, width: w, height: h))
  let ctx = NSGraphicsContext.current!.cgContext
  ctx.setLineCap(.round); ctx.setLineJoin(.round)
  func flip(_ p: NSPoint) -> CGPoint { CGPoint(x: p.x, y: p.y) }
  let line = Double(a.count > 9 ? Double(a[9])! : 3.0)
  let alpha = a.count > 10 ? Double(a[10])! : 1.0
  for (width, color) in [(line + 3, NSColor.white.withAlphaComponent(min(1, alpha + 0.4))), (line, NSColor(white: 0, alpha: alpha))] {
    ctx.setStrokeColor(color.cgColor); ctx.setLineWidth(width)
    for l in lines {
      ctx.beginPath()
      for (i, c) in l.enumerated() { let p = flip(snap.point(for: c)); i == 0 ? ctx.move(to: p) : ctx.addLine(to: p) }
      ctx.strokePath()
    }
  }
  // Trailhead: white dot with a black ring (routes are black: navy stays rare) (not on the faint session map, where the walk starts there)
  let s = flip(snap.point(for: startC)); let rr = alpha < 1 ? 0 : line + 1
  if rr > 0 {
    ctx.setFillColor(NSColor.white.cgColor); ctx.fillEllipse(in: CGRect(x: s.x - rr, y: s.y - rr, width: rr * 2, height: rr * 2))
    ctx.setStrokeColor(NSColor.black.cgColor); ctx.setLineWidth(line * 0.8)
    ctx.strokeEllipse(in: CGRect(x: s.x - rr, y: s.y - rr, width: rr * 2, height: rr * 2))
  }
  NSGraphicsContext.restoreGraphicsState()
  if a.count > 11 {
    // Longest line, oriented to start at the trailhead end, as fractions of the frame
    let longest = lines.max(by: { $0.count < $1.count })!
    let pts = longest.map { c -> [Double] in let p = snap.point(for: c); return [p.x / w, 1 - p.y / h] }
    let d = { (q: [Double]) in hypot(q[0] - s.x / w, q[1] - (1 - s.y / h)) }
    let ordered = d(pts.first!) <= d(pts.last!) ? pts : pts.reversed()
    let json = try! JSONSerialization.data(withJSONObject: ordered.map { $0.map { (($0 * 10000).rounded()) / 10000 } })
    try! json.write(to: URL(fileURLWithPath: a[11]))
  }
  let isJpeg = out.hasSuffix(".jpg")
  try! rep.representation(using: isJpeg ? .jpeg : .png, properties: isJpeg ? [.compressionFactor: 0.72] : [:])!.write(to: URL(fileURLWithPath: out))
  print("ok", out, Int(px.width), "x", Int(px.height))
  exit(0)
}
RunLoop.main.run()
