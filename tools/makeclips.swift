// 生成星河影院演示片源：程序绘制的动画画面 + 柔和背景音，H.264/AAC MP4
// 用法（在项目根目录，macOS）：
//   swiftc -O tools/makeclips.swift -o /tmp/makeclips && /tmp/makeclips assets/video
// 会覆盖 assets/video/clip1~4.mp4；片名、时长、色调在下面的 clips 数组里改。
import Foundation
import AVFoundation
import CoreGraphics
import CoreText
import CoreVideo

let W = 640, H = 360
let FPS: Int32 = 24
let SR = 44100
let outDir = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "."

struct Clip { let name: String; let title: String; let dur: Double; let hue: CGFloat; let notes: [Double] }
let clips = [
  Clip(name: "clip1", title: "演示片源 A · 星河", dur: 24, hue: 0.64, notes: [220.0, 277.18, 329.63]),
  Clip(name: "clip2", title: "演示片源 B · 海潮", dur: 28, hue: 0.52, notes: [196.0, 246.94, 293.66]),
  Clip(name: "clip3", title: "演示片源 C · 霞光", dur: 32, hue: 0.98, notes: [174.61, 220.0, 261.63]),
  Clip(name: "clip4", title: "演示片源 D · 森林", dur: 36, hue: 0.38, notes: [164.81, 207.65, 246.94])
]

func rgb(_ h0: CGFloat, _ s: CGFloat, _ b: CGFloat, _ a: CGFloat = 1) -> CGColor {
  let h = (h0.truncatingRemainder(dividingBy: 1) + 1).truncatingRemainder(dividingBy: 1) * 6
  let i = floor(h), f = h - i
  let p = b * (1 - s), q = b * (1 - s * f), t = b * (1 - s * (1 - f))
  var r: CGFloat = 0, g: CGFloat = 0, bl: CGFloat = 0
  switch Int(i) {
  case 0: (r, g, bl) = (b, t, p)
  case 1: (r, g, bl) = (q, b, p)
  case 2: (r, g, bl) = (p, b, t)
  case 3: (r, g, bl) = (p, q, b)
  case 4: (r, g, bl) = (t, p, b)
  default: (r, g, bl) = (b, p, q)
  }
  return CGColor(srgbRed: r, green: g, blue: bl, alpha: a)
}

var seed: UInt64 = 20261216
func rnd() -> CGFloat { seed = seed &* 6364136223846793005 &+ 1442695040888963407; return CGFloat((seed >> 33) % 100000) / 100000 }

func text(_ ctx: CGContext, _ s: String, _ size: CGFloat, _ x: CGFloat, _ y: CGFloat, _ color: CGColor, bold: Bool = false, align: Int = 0) {
  let font = CTFontCreateWithName((bold ? "PingFangSC-Semibold" : "PingFangSC-Regular") as CFString, size, nil)
  let attrs: [NSAttributedString.Key: Any] = [
    NSAttributedString.Key(kCTFontAttributeName as String): font,
    NSAttributedString.Key(kCTForegroundColorAttributeName as String): color
  ]
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: s, attributes: attrs))
  let w = CGFloat(CTLineGetTypographicBounds(line, nil, nil, nil))
  let xx = align == 1 ? x - w / 2 : (align == 2 ? x - w : x)
  ctx.textPosition = CGPoint(x: xx, y: y)
  CTLineDraw(line, ctx)
}

func mmss(_ t: Double) -> String { let s = Int(t); return String(format: "%02d:%02d", s / 60, s % 60) }

func ridge(_ ctx: CGContext, _ base: CGFloat, _ amp: CGFloat, _ k: CGFloat, _ shift: CGFloat, _ color: CGColor) {
  let p = CGMutablePath()
  p.move(to: CGPoint(x: 0, y: 0))
  var x: CGFloat = 0
  while x <= CGFloat(W) + 8 {
    let u = (x + shift) * k
    let y = base + amp * (sin(u) * 0.6 + sin(u * 2.3 + 1.7) * 0.3 + sin(u * 5.1 + 0.4) * 0.1)
    p.addLine(to: CGPoint(x: x, y: y))
    x += 8
  }
  p.addLine(to: CGPoint(x: CGFloat(W), y: 0))
  p.closeSubpath()
  ctx.addPath(p); ctx.setFillColor(color); ctx.fillPath()
}

func draw(_ ctx: CGContext, _ c: Clip, _ t: Double, _ stars: [(CGFloat, CGFloat, CGFloat, CGFloat)]) {
  let Wf = CGFloat(W), Hf = CGFloat(H), tt = CGFloat(t)
  let hue = c.hue + 0.03 * sin(tt / 5)
  let cs = CGColorSpace(name: CGColorSpace.sRGB)!
  let g = CGGradient(colorsSpace: cs, colors: [rgb(hue + 0.06, 0.55, 0.50), rgb(hue, 0.75, 0.12)] as CFArray, locations: [0, 1])!
  ctx.drawLinearGradient(g, start: CGPoint(x: 0, y: 0), end: CGPoint(x: 0, y: Hf), options: [])
  // 星星闪烁
  for s in stars {
    let a = 0.25 + 0.75 * abs(sin(tt * s.3 + s.0 * 9))
    ctx.setFillColor(CGColor(srgbRed: 1, green: 1, blue: 1, alpha: a))
    ctx.fillEllipse(in: CGRect(x: s.0 * Wf, y: Hf * 0.35 + s.1 * Hf * 0.65, width: s.2, height: s.2))
  }
  // 月亮缓缓移动
  let mx = Wf * 0.15 + Wf * 0.7 * CGFloat(t / c.dur), my = Hf * 0.62 + 30 * sin(CGFloat.pi * CGFloat(t / c.dur))
  let glow = CGGradient(colorsSpace: cs, colors: [rgb(hue + 0.1, 0.15, 1, 0.55), rgb(hue + 0.1, 0.15, 1, 0)] as CFArray, locations: [0, 1])!
  ctx.drawRadialGradient(glow, startCenter: CGPoint(x: mx, y: my), startRadius: 0, endCenter: CGPoint(x: mx, y: my), endRadius: 90, options: [])
  ctx.setFillColor(rgb(hue + 0.1, 0.12, 0.98)); ctx.fillEllipse(in: CGRect(x: mx - 30, y: my - 30, width: 60, height: 60))
  // 三层视差山丘
  ridge(ctx, Hf * 0.34, 26, 0.006, tt * 6, rgb(hue, 0.55, 0.26))
  ridge(ctx, Hf * 0.24, 22, 0.009, tt * 14 + 300, rgb(hue - 0.02, 0.60, 0.18))
  ridge(ctx, Hf * 0.12, 16, 0.014, tt * 30 + 900, rgb(hue - 0.04, 0.65, 0.10))
  // 文字
  let white = CGColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.95)
  text(ctx, c.title, 30, 28, 52, white, bold: true)
  text(ctx, "星河影院 XINGHE VOD · 程序生成的演示视频", 13, 28, 30, CGColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.7))
  text(ctx, mmss(t) + " / " + mmss(c.dur), 18, Wf - 24, Hf - 40, white, align: 2)
  // 底部进度
  ctx.setFillColor(CGColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.18)); ctx.fill(CGRect(x: 0, y: 0, width: Wf, height: 4))
  ctx.setFillColor(rgb(0.56, 0.85, 1)); ctx.fill(CGRect(x: 0, y: 0, width: Wf * CGFloat(t / c.dur), height: 4))
}

var asbd = AudioStreamBasicDescription(mSampleRate: Float64(SR), mFormatID: kAudioFormatLinearPCM,
  mFormatFlags: kLinearPCMFormatFlagIsSignedInteger | kLinearPCMFormatFlagIsPacked,
  mBytesPerPacket: 4, mFramesPerPacket: 1, mBytesPerFrame: 4, mChannelsPerFrame: 2, mBitsPerChannel: 16, mReserved: 0)
var afmt: CMAudioFormatDescription?
CMAudioFormatDescriptionCreate(allocator: kCFAllocatorDefault, asbd: &asbd, layoutSize: 0, layout: nil,
  magicCookieSize: 0, magicCookie: nil, extensions: nil, formatDescriptionOut: &afmt)

func audio(_ c: Clip, _ start: Int, _ count: Int) -> CMSampleBuffer {
  var data = [Int16](repeating: 0, count: count * 2)
  let total = c.dur
  for i in 0..<count {
    let t = Double(start + i) / Double(SR)
    let env = min(1, t / 1.5) * min(1, max(0, (total - t) / 1.5))
    var v = 0.0
    for (k, f) in c.notes.enumerated() {
      let lfo = 0.6 + 0.4 * sin(2 * Double.pi * (0.07 + 0.03 * Double(k)) * t + Double(k))
      v += sin(2 * Double.pi * f * t) * lfo
      v += 0.3 * sin(2 * Double.pi * f * 2.001 * t) * lfo
    }
    let pulse = 0.5 + 0.5 * sin(2 * Double.pi * 0.25 * t)
    v = v / Double(c.notes.count) * 0.16 * env * (0.7 + 0.3 * pulse)
    let s = Int16(max(-1, min(1, v)) * 32767)
    data[i * 2] = s
    data[i * 2 + 1] = Int16(max(-1, min(1, v * 0.92)) * 32767)
  }
  let bytes = count * 4
  var block: CMBlockBuffer?
  CMBlockBufferCreateWithMemoryBlock(allocator: kCFAllocatorDefault, memoryBlock: nil, blockLength: bytes,
    blockAllocator: kCFAllocatorDefault, customBlockSource: nil, offsetToData: 0, dataLength: bytes, flags: 0, blockBufferOut: &block)
  _ = data.withUnsafeBytes { CMBlockBufferReplaceDataBytes(with: $0.baseAddress!, blockBuffer: block!, offsetIntoDestination: 0, dataLength: bytes) }
  var sb: CMSampleBuffer?
  CMAudioSampleBufferCreateReadyWithPacketDescriptions(allocator: kCFAllocatorDefault, dataBuffer: block!, formatDescription: afmt!,
    sampleCount: count, presentationTimeStamp: CMTime(value: CMTimeValue(start), timescale: CMTimeScale(SR)),
    packetDescriptions: nil, sampleBufferOut: &sb)
  return sb!
}


for c in clips {
  let url = URL(fileURLWithPath: outDir).appendingPathComponent(c.name + ".mp4")
  try? FileManager.default.removeItem(at: url)
  let writer = try! AVAssetWriter(outputURL: url, fileType: .mp4)
  writer.shouldOptimizeForNetworkUse = true
  let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 550_000, AVVideoMaxKeyFrameIntervalKey: 48,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264MainAutoLevel] as [String: Any]
  ])
  vIn.expectsMediaDataInRealTime = false
  let aIn = AVAssetWriterInput(mediaType: .audio, outputSettings: [
    AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: SR, AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 64000
  ])
  aIn.expectsMediaDataInRealTime = false
  let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: vIn, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32ARGB,
    kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H
  ])
  writer.add(vIn); writer.add(aIn)
  writer.startWriting()
  writer.startSession(atSourceTime: .zero)

  seed = UInt64(c.name.hashValue & 0xffff) + 99
  var stars: [(CGFloat, CGFloat, CGFloat, CGFloat)] = []
  for _ in 0..<110 { stars.append((rnd(), rnd(), 1 + rnd() * 2.2, 0.4 + rnd() * 1.6)) }

  let frames = Int(c.dur * Double(FPS))
  let totalSamples = Int(c.dur * Double(SR))
  var aPos = 0, f = 0
  var vDone = false, aDone = false
  while !(vDone && aDone) {
    var progressed = false
    if !vDone && vIn.isReadyForMoreMediaData {
      let t = Double(f) / Double(FPS)
      var pb: CVPixelBuffer?
      CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
      CVPixelBufferLockBaseAddress(pb!, [])
      let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: W, height: H, bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue)!
      draw(ctx, c, t, stars)
      CVPixelBufferUnlockBaseAddress(pb!, [])
      adaptor.append(pb!, withPresentationTime: CMTime(value: CMTimeValue(f), timescale: FPS))
      f += 1
      if f >= frames { vIn.markAsFinished(); vDone = true }
      progressed = true
    }
    if !aDone && aIn.isReadyForMoreMediaData {
      let n = min(2048, totalSamples - aPos)
      aIn.append(audio(c, aPos, n))
      aPos += n
      if aPos >= totalSamples { aIn.markAsFinished(); aDone = true }
      progressed = true
    }
    if !progressed { usleep(1000) }
  }
  let sem = DispatchSemaphore(value: 0)
  writer.finishWriting { sem.signal() }
  sem.wait()
  if writer.status != .completed { print("FAIL", c.name, writer.error as Any); exit(1) }
  print("ok", c.name)
}
