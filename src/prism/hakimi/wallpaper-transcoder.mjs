/**
 * DreamSkin Prism v5.0 — Hakimi Adaptive Wallpaper Video Transcoder
 * Zero external npm dependencies.
 * - O(1) MP4 `moov/trak/tkhd` dimension reader + `ftyp` header validation
 * - 3-way fallback: ffmpeg -> Windows WinRT MediaTranscoder -> macOS AVFoundation
 * - Atomic `.tmp` write + LRU cache retention (default max 8 files)
 * - Strictly uses `execFile` without shell
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export const VALID_BG_VIDEO_RES = Object.freeze(['auto', '1440p', '1080p', 'original']);
const DEFAULT_MAX_CACHE_FILES = 8;

/**
 * Fast, zero-dependency MP4 `moov -> trak -> tkhd` dimension reader.
 * Seeks over `mdat` boxes in O(1) without loading video payload into memory.
 */
export function readMp4Dimensions(filePath) {
  let fd;
  try {
    const st = fs.statSync(filePath);
    if (!st.isFile() || st.size < 32) return null;
    fd = fs.openSync(filePath, 'r');
    const hdr = Buffer.allocUnsafe(16);

    function readHeader(pos, limit) {
      if (pos + 8 > limit) return null;
      const n = fs.readSync(fd, hdr, 0, Math.min(16, limit - pos), pos);
      if (n < 8) return null;
      let size = hdr.readUInt32BE(0);
      const type = hdr.toString('ascii', 4, 8);
      let headerSize = 8;
      if (size === 1) {
        if (n < 16) return null;
        size = Number(hdr.readBigUInt64BE(8));
        headerSize = 16;
      } else if (size === 0) {
        size = limit - pos;
      }
      if (!Number.isFinite(size) || size < headerSize || pos + size > limit) return null;
      return { type, size, headerSize, dataStart: pos + headerSize, end: pos + size };
    }

    function parseTkhd(dataStart, end) {
      const len = end - dataStart;
      if (len < 84) return null;
      const buf = Buffer.allocUnsafe(Math.min(112, len));
      const n = fs.readSync(fd, buf, 0, buf.length, dataStart);
      if (n < 84) return null;
      const version = buf[0];
      const wOff = version === 1 ? 88 : 76;
      const hOff = wOff + 4;
      if (hOff + 4 > n) return null;
      const w = Math.round(buf.readUInt32BE(wOff) / 65536);
      const h = Math.round(buf.readUInt32BE(hOff) / 65536);
      if (w >= 64 && h >= 64 && w <= 16384 && h <= 16384) {
        return { width: w, height: h };
      }
      return null;
    }

    function walk(start, limit, depth) {
      if (depth > 4) return null;
      let pos = start;
      let best = null;
      let guard = 0;
      while (pos + 8 <= limit && guard++ < 512) {
        const box = readHeader(pos, limit);
        if (!box) break;
        if (box.type === 'moov' || box.type === 'trak') {
          const found = walk(box.dataStart, box.end, depth + 1);
          if (found && (!best || found.width * found.height > best.width * best.height)) {
            best = found;
          }
        } else if (box.type === 'tkhd') {
          const dims = parseTkhd(box.dataStart, box.end);
          if (dims && (!best || dims.width * dims.height > best.width * best.height)) {
            best = dims;
          }
        }
        pos = box.end;
      }
      return best;
    }

    return walk(0, st.size, 0);
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

/**
 * Validates that a file exists, is >= 32 KiB, and starts with an ISO BMFF `ftyp` box.
 */
export function isValidMp4File(filePath, minBytes = 32768) {
  let fd;
  try {
    const st = fs.statSync(filePath);
    if (!st.isFile() || st.size < minBytes) return false;
    fd = fs.openSync(filePath, 'r');
    const hdr = Buffer.allocUnsafe(12);
    if (fs.readSync(fd, hdr, 0, 12, 0) < 12) return false;
    return hdr.toString('ascii', 4, 8) === 'ftyp';
  } catch {
    return false;
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

export function normalizeScreenMetrics(rawW, rawH) {
  const w = Math.round(Number(rawW) || 0);
  const h = Math.round(Number(rawH) || 0);
  if (w < 640 || h < 360 || w > 15360 || h > 8640) return null;
  return {
    width: Math.max(1280, Math.min(3840, w)),
    height: Math.max(720, Math.min(2160, h)),
  };
}

/**
 * Pure resolution/fps target calculator.
 * Accepts either positional `(srcW, srcH, srcFps, preset)` or an options object.
 * Preserves aspect ratio, emits even dimensions, never upscales, caps >30fps to 30fps CFR.
 */
export function computeAdaptiveVideoTarget(srcWOrOpts, srcHArg, srcFpsArg = 30, presetArg = 'auto') {
  let opts;
  if (srcWOrOpts && typeof srcWOrOpts === 'object') {
    opts = srcWOrOpts;
  } else {
    const presetVal = typeof presetArg === 'object' && presetArg !== null
      ? presetArg
      : { resMode: String(presetArg || 'auto') };
    opts = {
      srcW: srcWOrOpts,
      srcH: srcHArg,
      srcFps: srcFpsArg,
      screenW: presetVal.screenW ?? 1920,
      screenH: presetVal.screenH ?? 1080,
      resMode: presetVal.resMode ?? presetVal.preset ?? 'auto',
    };
  }

  const rawMode = String(opts.resMode ?? opts.preset ?? 'auto').trim().toLowerCase();
  const mode = VALID_BG_VIDEO_RES.includes(rawMode) ? rawMode : 'auto';
  const inW = Math.round(Number(opts.srcW) || 0);
  const inH = Math.round(Number(opts.srcH) || 0);
  const rawFps = Number(opts.srcFps);
  const cleanFps = Number.isFinite(rawFps) && rawFps >= 12 && rawFps <= 120 ? rawFps : 30;
  const targetFps = cleanFps > 30.5 ? 30 : Math.max(24, Math.round(cleanFps));

  if (mode === 'original' || inW < 64 || inH < 64) {
    return {
      mode,
      needTranscode: false,
      srcW: inW,
      srcH: inH,
      srcFps: Math.round(cleanFps),
      targetW: inW,
      targetH: inH,
      targetFps: Math.round(cleanFps),
      reason: mode === 'original' ? 'original' : 'unknown-source',
    };
  }

  let boxW = 3840;
  let boxH = 2160;
  if (mode === '1080p') {
    boxW = 1920;
    boxH = 1080;
  } else if (mode === '1440p') {
    boxW = 2560;
    boxH = 1440;
  } else {
    const norm = normalizeScreenMetrics(opts.screenW ?? 1920, opts.screenH ?? 1080);
    if (!norm) {
      return {
        mode,
        needTranscode: false,
        srcW: inW,
        srcH: inH,
        srcFps: Math.round(cleanFps),
        targetW: inW,
        targetH: inH,
        targetFps: Math.round(cleanFps),
        reason: 'no-screen-metrics',
      };
    }
    boxW = norm.width;
    boxH = norm.height;
  }

  const scale = Math.min(1, boxW / inW, boxH / inH);
  const targetW = Math.max(2, Math.floor((inW * scale) / 2) * 2);
  const targetH = Math.max(2, Math.floor((inH * scale) / 2) * 2);
  const isDownscale = targetW < inW - 2 || targetH < inH - 2;

  return {
    mode,
    needTranscode: isDownscale,
    srcW: inW,
    srcH: inH,
    srcFps: Math.round(cleanFps),
    targetW: isDownscale ? targetW : inW,
    targetH: isDownscale ? targetH : inH,
    targetFps: isDownscale ? targetFps : Math.round(cleanFps),
    reason: isDownscale ? 'downscale' : 'already-native',
  };
}

/**
 * Cleans up orphan `.tmp-*` files and prunes cached `.mp4` files by mtime LRU.
 */
export function cleanupVideoCache(cacheDir, maxFiles = DEFAULT_MAX_CACHE_FILES, keepFile = '') {
  const limit = Math.max(1, Math.round(Number(maxFiles) || DEFAULT_MAX_CACHE_FILES));
  const removed = [];
  try {
    if (!cacheDir || !fs.existsSync(cacheDir)) return { removed, kept: 0 };
    const names = fs.readdirSync(cacheDir);
    const mp4Entries = [];
    for (const name of names) {
      const full = path.join(cacheDir, name);
      if (name.includes('.tmp-')) {
        try {
          fs.unlinkSync(full);
          removed.push(full);
        } catch {}
        continue;
      }
      if (name.endsWith('.mp4')) {
        try {
          const st = fs.statSync(full);
          if (st.isFile()) mp4Entries.push({ full, mtimeMs: st.mtimeMs });
        } catch {}
      }
    }
    mp4Entries.sort((a, b) => b.mtimeMs - a.mtimeMs);
    let kept = 0;
    for (let i = 0; i < mp4Entries.length; i++) {
      const entry = mp4Entries[i];
      if (i < limit || (keepFile && path.resolve(entry.full) === path.resolve(keepFile))) {
        kept++;
        continue;
      }
      try {
        fs.unlinkSync(entry.full);
        removed.push(entry.full);
      } catch {}
    }
    return { removed, kept };
  } catch {
    return { removed, kept: 0 };
  }
}

function findExecutableInCandidates(candidates) {
  for (const cand of candidates) {
    if (!cand) continue;
    try {
      if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
    } catch {}
  }
  return '';
}

function scanWinGetFfmpeg() {
  try {
    const localApp = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
    const pkgsDir = path.join(localApp, 'Microsoft', 'WinGet', 'Packages');
    if (!fs.existsSync(pkgsDir)) return '';
    const dirs = fs.readdirSync(pkgsDir).filter((d) => /ffmpeg/i.test(d));
    for (const d of dirs) {
      const full = path.join(pkgsDir, d);
      const direct = path.join(full, 'bin', 'ffmpeg.exe');
      if (fs.existsSync(direct)) return direct;
      try {
        for (const sub of fs.readdirSync(full)) {
          const nested = path.join(full, sub, 'bin', 'ffmpeg.exe');
          if (fs.existsSync(nested)) return nested;
        }
      } catch {}
    }
  } catch {}
  return '';
}

export async function discoverFfmpegPath() {
  const isWin = process.platform === 'win32';
  const envCustom = String(process.env.HAKIMI_FFMPEG_PATH || '').trim();
  if (envCustom && fs.existsSync(envCustom)) return envCustom;

  try {
    const finder = isWin ? 'where.exe' : '/usr/bin/which';
    const { stdout } = await execFileAsync(finder, ['ffmpeg'], { windowsHide: true, timeout: 3000 });
    const first = String(stdout || '').split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (first && fs.existsSync(first)) return first;
  } catch {}

  if (isWin) {
    const home = os.homedir();
    const hit = findExecutableInCandidates([
      path.join(home, 'scoop', 'shims', 'ffmpeg.exe'),
      'C:\\ProgramData\\chocolatey\\bin\\ffmpeg.exe',
      'C:\\ffmpeg\\bin\\ffmpeg.exe',
      'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
    ]);
    if (hit) return hit;
    const wg = scanWinGetFfmpeg();
    if (wg) return wg;
  } else if (process.platform === 'darwin') {
    const hit = findExecutableInCandidates([
      '/opt/homebrew/bin/ffmpeg',
      '/usr/local/bin/ffmpeg',
      '/opt/local/bin/ffmpeg',
    ]);
    if (hit) return hit;
  }
  return '';
}

async function probeFpsWithFfprobe(ffmpegPath, srcPath) {
  if (!ffmpegPath) return null;
  try {
    const ffprobePath = path.join(
      path.dirname(ffmpegPath),
      process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe',
    );
    if (!fs.existsSync(ffprobePath)) return null;
    const { stdout } = await execFileAsync(
      ffprobePath,
      [
        '-v', 'error',
        '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,r_frame_rate,avg_frame_rate',
        '-of', 'json',
        srcPath,
      ],
      { windowsHide: true, timeout: 5000 },
    );
    const parsed = JSON.parse(String(stdout || '{}'));
    const s = Array.isArray(parsed?.streams) ? parsed.streams[0] : null;
    if (!s) return null;
    const parseRate = (raw) => {
      const m = String(raw || '').match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
      if (m && Number(m[2]) > 0) return Number(m[1]) / Number(m[2]);
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : null;
    };
    const fps = parseRate(s.avg_frame_rate) || parseRate(s.r_frame_rate) || 30;
    return {
      width: Math.round(Number(s.width) || 0),
      height: Math.round(Number(s.height) || 0),
      fps,
    };
  } catch {
    return null;
  }
}

async function transcodeWithFfmpeg(ffmpegPath, srcPath, tmpOut, targetW, targetH, targetFps) {
  const gop = Math.max(12, Math.round(targetFps));
  await execFileAsync(
    ffmpegPath,
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-i', srcPath,
      '-an', '-sn', '-dn',
      '-vf', `scale=${targetW}:${targetH}:flags=lanczos`,
      '-r', String(targetFps),
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-profile:v', 'high',
      '-preset', 'veryfast',
      '-crf', '20',
      '-bf', '0',
      '-g', String(gop),
      '-movflags', '+faststart',
      tmpOut,
    ],
    { windowsHide: true, timeout: 180000 },
  );
}

async function transcodeWithWinRt(srcPath, tmpOut, targetW, targetH, targetFps) {
  const bitrate = Math.max(4500000, Math.min(20000000, Math.round(targetW * targetH * targetFps * 0.14)));
  const psScript = [
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -AssemblyName System.Runtime.WindowsRuntime',
    "$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]",
    "$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]",
    'function AwaitOp($op, $t) { $m = $asTaskGeneric.MakeGenericMethod($t); $task = $m.Invoke($null, @($op)); $task.Wait(); return $task.Result }',
    'function AwaitProg($op, $t) { $m = $asTaskAction.MakeGenericMethod($t); $task = $m.Invoke($null, @($op)); $task.Wait() }',
    '[void][Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]',
    '[void][Windows.Storage.StorageFolder, Windows.Storage, ContentType=WindowsRuntime]',
    '[void][Windows.Storage.CreationCollisionOption, Windows.Storage, ContentType=WindowsRuntime]',
    '[void][Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType=WindowsRuntime]',
    '[void][Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType=WindowsRuntime]',
    '$srcFile = AwaitOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:HAKIMI_TC_SRC)) ([Windows.Storage.StorageFile])',
    '$outDir = Split-Path -Parent $env:HAKIMI_TC_OUT',
    '$outName = Split-Path -Leaf $env:HAKIMI_TC_OUT',
    '$folder = AwaitOp ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($outDir)) ([Windows.Storage.StorageFolder])',
    '$dstFile = AwaitOp ($folder.CreateFileAsync($outName, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])',
    '$profile = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp4([Windows.Media.MediaProperties.VideoEncodingQuality]::HD1080p)',
    '$profile.Audio = $null',
    '$profile.Video.Width = [uint32]$env:HAKIMI_TC_W',
    '$profile.Video.Height = [uint32]$env:HAKIMI_TC_H',
    '$profile.Video.Bitrate = [uint32]$env:HAKIMI_TC_BR',
    '$profile.Video.FrameRate.Numerator = [uint32]$env:HAKIMI_TC_FPS',
    '$profile.Video.FrameRate.Denominator = [uint32]1',
    '$tc = [Windows.Media.Transcoding.MediaTranscoder]::new()',
    '$tc.HardwareAccelerationEnabled = $true',
    '$prep = AwaitOp ($tc.PrepareFileTranscodeAsync($srcFile, $dstFile, $profile)) ([Windows.Media.Transcoding.PrepareTranscodeResult])',
    "if (-not $prep.CanTranscode) { throw ('Cannot transcode: ' + $prep.FailureReason) }",
    'AwaitProg ($prep.TranscodeAsync()) ([double])',
  ].join('; ');

  await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
    {
      windowsHide: true,
      timeout: 180000,
      env: {
        ...process.env,
        HAKIMI_TC_SRC: srcPath,
        HAKIMI_TC_OUT: tmpOut,
        HAKIMI_TC_W: String(targetW),
        HAKIMI_TC_H: String(targetH),
        HAKIMI_TC_FPS: String(targetFps),
        HAKIMI_TC_BR: String(bitrate),
      },
    },
  );
}

async function transcodeWithMacAvFoundation(srcPath, tmpOut, targetW) {
  const avPreset = targetW <= 1360 ? 'AVAssetExportPreset1280x720' : 'AVAssetExportPreset1920x1080';
  const jxa = `
ObjC.import("Foundation");
ObjC.import("AVFoundation");
function run() {
  var env = $.NSProcessInfo.processInfo.environment;
  var src = ObjC.unwrap(env.objectForKey("HAKIMI_TC_SRC"));
  var out = ObjC.unwrap(env.objectForKey("HAKIMI_TC_OUT"));
  var preset = ObjC.unwrap(env.objectForKey("HAKIMI_TC_PRESET"));
  var asset = $.AVURLAsset.URLAssetWithURLOptions($.NSURL.fileURLWithPath(src), null);
  var exp = $.AVAssetExportSession.exportSessionWithAssetPresetName(asset, preset);
  if (!exp) throw new Error("AVAssetExportSession unavailable");
  exp.outputURL = $.NSURL.fileURLWithPath(out);
  exp.outputFileType = $.AVFileTypeMPEG4;
  exp.shouldOptimizeForNetworkUse = true;
  var done = false;
  var errMsg = "";
  exp.exportAsynchronouslyWithCompletionHandler(function() {
    if (exp.status !== 3) {
      errMsg = exp.error ? ObjC.unwrap(exp.error.localizedDescription) : ("status=" + exp.status);
    }
    done = true;
  });
  var deadline = Date.now() + 170000;
  while (!done && Date.now() < deadline) {
    $.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(0.05));
  }
  if (!done || errMsg) throw new Error(errMsg || "AVAssetExportSession timeout");
}
`;
  await execFileAsync('/usr/bin/osascript', ['-l', 'JavaScript', '-e', jxa], {
    timeout: 180000,
    env: {
      ...process.env,
      HAKIMI_TC_SRC: srcPath,
      HAKIMI_TC_OUT: tmpOut,
      HAKIMI_TC_PRESET: avPreset,
    },
  });
}

function buildCacheFilePath(cacheDir, { id, srcSize, srcMtimeSec, targetW, targetH, targetFps }) {
  const safeId = String(id || 'wp').replace(/[^a-z0-9_-]/gi, '_').slice(0, 48);
  return path.join(cacheDir, `${safeId}-${srcSize}-${srcMtimeSec}-${targetW}x${targetH}-${targetFps}fps.mp4`);
}

/**
 * One-shot adaptive wallpaper video transcoder with atomic `.tmp` write,
 * 3-way engine fallback (ffmpeg -> WinRT -> macOS AVFoundation), and LRU pruning.
 */
export async function transcodeWallpaperVideo({
  srcPath,
  id = 'wp',
  cacheDir,
  preset = 'auto',
  ffmpegPath = '',
  screenW = 1920,
  screenH = 1080,
  maxCacheFiles = DEFAULT_MAX_CACHE_FILES,
} = {}) {
  if (!srcPath || !fs.existsSync(srcPath)) {
    return { ok: false, adapted: false, filePath: srcPath || '', error: 'source-not-found' };
  }
  const st = fs.statSync(srcPath);
  if (!st.isFile() || !isValidMp4File(srcPath)) {
    return { ok: false, adapted: false, filePath: srcPath, error: 'invalid-mp4-source' };
  }

  const dims = readMp4Dimensions(srcPath);
  const srcW = dims?.width || 0;
  const srcH = dims?.height || 0;
  const srcMtimeSec = Math.floor(st.mtimeMs / 1000);

  let ff = String(ffmpegPath || '').trim();
  if (!ff || !fs.existsSync(ff)) {
    ff = await discoverFfmpegPath();
  }

  let probed = null;
  if (ff) {
    probed = await probeFpsWithFfprobe(ff, srcPath);
  }

  const target = computeAdaptiveVideoTarget({
    srcW: probed?.width || srcW,
    srcH: probed?.height || srcH,
    srcFps: probed?.fps || 30,
    screenW,
    screenH,
    resMode: typeof preset === 'string' ? preset : preset?.resMode || 'auto',
  });

  if (!target.needTranscode) {
    return {
      ok: true,
      adapted: false,
      cached: false,
      engine: 'passthrough',
      filePath: srcPath,
      target,
      originalBytes: st.size,
      cachedBytes: st.size,
    };
  }

  if (!cacheDir) {
    return { ok: false, adapted: false, filePath: srcPath, target, error: 'missing-cache-dir' };
  }
  fs.mkdirSync(cacheDir, { recursive: true });

  const finalOut = buildCacheFilePath(cacheDir, {
    id,
    srcSize: st.size,
    srcMtimeSec,
    targetW: target.targetW,
    targetH: target.targetH,
    targetFps: target.targetFps,
  });

  if (isValidMp4File(finalOut)) {
    const cachedSt = fs.statSync(finalOut);
    return {
      ok: true,
      adapted: true,
      cached: true,
      engine: 'cache',
      filePath: finalOut,
      target,
      originalBytes: st.size,
      cachedBytes: cachedSt.size,
    };
  }

  const tmpOut = `${finalOut}.tmp-${process.pid}-${Date.now()}.mp4`;
  let engine = '';
  try {
    if (ff) {
      engine = 'ffmpeg';
      await transcodeWithFfmpeg(ff, srcPath, tmpOut, target.targetW, target.targetH, target.targetFps);
    } else if (process.platform === 'win32') {
      engine = 'winrt';
      await transcodeWithWinRt(srcPath, tmpOut, target.targetW, target.targetH, target.targetFps);
    } else if (process.platform === 'darwin' && target.targetW <= 1920) {
      engine = 'avfoundation';
      await transcodeWithMacAvFoundation(srcPath, tmpOut, target.targetW);
    } else {
      throw new Error('no-transcoder-available');
    }

    if (!isValidMp4File(tmpOut)) {
      throw new Error('transcode-output-invalid');
    }
    fs.renameSync(tmpOut, finalOut);
    cleanupVideoCache(cacheDir, maxCacheFiles, finalOut);
    const cachedSt = fs.statSync(finalOut);
    return {
      ok: true,
      adapted: true,
      cached: false,
      engine,
      filePath: finalOut,
      target,
      originalBytes: st.size,
      cachedBytes: cachedSt.size,
    };
  } catch (err) {
    try { fs.unlinkSync(tmpOut); } catch {}
    return {
      ok: false,
      adapted: false,
      cached: false,
      engine,
      filePath: srcPath,
      target,
      originalBytes: st.size,
      cachedBytes: 0,
      error: String(err?.message || err || 'transcode-failed').slice(0, 160),
    };
  }
}
