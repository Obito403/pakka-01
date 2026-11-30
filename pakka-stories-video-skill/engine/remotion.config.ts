import { Config } from "@remotion/cli/config";
// JPEG frames are fast but JPEG is full-range, and H.264 then came out as yuvj420p (color_range=pc).
// QA (tools/qa.py) requires H.264 yuv420p for a clean 1080p delivery, so the colour space and pixel format are
// pinned here: BT.709 + limited range, which is what YouTube expects for SDR 1080p30.
Config.setVideoImageFormat("jpeg");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
// Software WebGL works on every machine without a GPU (only the 3D bake uses WebGL; story renders use baked PNGs).
// On a Windows PC with a working GPU you may try: set PAKKA_GL=angle
Config.setChromiumOpenGlRenderer((process.env.PAKKA_GL as "swangle" | "angle" | "egl" | "swiftshader" | undefined) ?? "swangle");
// Point at an already-downloaded Chrome/Chromium when Remotion cannot fetch its own headless shell
// (offline machines, Linux without the Chrome CDN, CI). Same idea as PAKKA_GL: opt-in, unset on Windows.
if (process.env.PAKKA_BROWSER) Config.setBrowserExecutable(process.env.PAKKA_BROWSER);
if (process.env.PAKKA_CHROME_MODE) Config.setChromeMode(process.env.PAKKA_CHROME_MODE as "headless-shell" | "chrome-for-testing");
