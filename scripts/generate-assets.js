/*
  Generates app icons, splash screens, and Android/iOS icon sets.
  Requirements:
    - npm i -D sharp
  Usage:
    - node scripts/generate-assets.js ./assets/source/logo.png
    - node scripts/generate-assets.js --auto   # generate procedural logo similar to provided image
*/

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const OUTPUT_DIR = path.resolve(__dirname, "..", "assets", "images");
const IOS_APPICON_DIR = path.resolve(
  __dirname,
  "..",
  "assets",
  "ios",
  "AppIcon.appiconset"
);

const ICON_SIZES = [1024];
const SPLASH = { width: 1242, height: 2436, background: "#FFFFFF" }; // iPhone X ratio, Expo will scale
const ANDROID_FOREGROUND = 432; // px for 108x108 dp at 4x
const ANDROID_BACKGROUND_SIZE = 1080; // generous square background

async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

async function generateProceduralLogo() {
  // Recreate a tilted squares motif similar to the provided image
  const size = 1024;
  const canvas = sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    },
  });

  const square = async (color) =>
    sharp({
      create: { width: 520, height: 520, channels: 4, background: color },
    })
      .png()
      .toBuffer();

  const red = await square("#EA4335");
  const yellow = await square("#FBBC04");
  const blue = await square("#4285F4");
  const purple = await square("#6A3CBC");
  const green = await sharp({
    create: { width: 120, height: 120, channels: 4, background: "#34A853" },
  })
    .png()
    .toBuffer();

  const composed = await canvas
    .composite([
      { input: red, top: 110, left: 110, blend: "over" },
      { input: yellow, top: 140, left: 420, blend: "over" },
      { input: blue, top: 440, left: 350, blend: "over" },
      { input: purple, top: 420, left: 40, blend: "over" },
      { input: green, top: 350, left: 450, blend: "over" },
    ])
    .png()
    .toBuffer();

  // Slight rotation to mimic tilt
  return await sharp(composed)
    .rotate(20, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

async function generateIcon(inputPath) {
  for (const size of ICON_SIZES) {
    const out = path.join(OUTPUT_DIR, "icon.png");
    await sharp(inputPath)
      .resize(size, size, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toFile(out);
  }
}

async function generateSplash(inputPath) {
  const out = path.join(OUTPUT_DIR, "splash-icon.png");
  const canvas = sharp({
    create: {
      width: SPLASH.width,
      height: SPLASH.height,
      channels: 4,
      background: SPLASH.background,
    },
  });

  const logo = await sharp(inputPath)
    .resize(Math.floor(SPLASH.width * 0.45))
    .png()
    .toBuffer();

  const composed = await canvas
    .composite([{ input: logo, gravity: "center" }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  await sharp(composed).toFile(out);
}

async function generateAndroidAdaptive(inputPath) {
  // Foreground: transparent canvas with centered logo
  const fgOut = path.join(OUTPUT_DIR, "android-icon-foreground.png");
  const bgOut = path.join(OUTPUT_DIR, "android-icon-background.png");
  const monoOut = path.join(OUTPUT_DIR, "android-icon-monochrome.png");

  const foregroundCanvas = sharp({
    create: {
      width: ANDROID_BACKGROUND_SIZE,
      height: ANDROID_BACKGROUND_SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  });

  const centeredLogo = await sharp(inputPath)
    .resize(ANDROID_FOREGROUND, ANDROID_FOREGROUND, { fit: "contain" })
    .png()
    .toBuffer();

  await foregroundCanvas
    .composite([{ input: centeredLogo, gravity: "center" }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(fgOut);

  // Background: solid color picked to match current config (#E6F4FE)
  await sharp({
    create: {
      width: ANDROID_BACKGROUND_SIZE,
      height: ANDROID_BACKGROUND_SIZE,
      channels: 4,
      background: "#E6F4FE",
    },
  })
    .png()
    .toFile(bgOut);

  // Monochrome (grayscale version for Android 13+)
  await sharp(fgOut).grayscale().toFile(monoOut);
}

async function generateIosAppIcon(inputPath) {
  const iosSizes = [
    { size: 20, scales: [2, 3] },
    { size: 29, scales: [2, 3] },
    { size: 40, scales: [2, 3] },
    { size: 60, scales: [2, 3] },
    { size: 76, scales: [1, 2] },
    { size: 83.5, scales: [2] },
    { size: 1024, scales: [1], idiom: "ios-marketing" },
  ];
  await ensureDir(IOS_APPICON_DIR);
  const images = [];

  for (const { size, scales, idiom } of iosSizes) {
    for (const scale of scales) {
      const px = Math.round(size * scale);
      const filename = `AppIcon-${size}x${size}@${scale}x.png`;
      await sharp(inputPath)
        .resize(px, px, {
          fit: "contain",
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png({ compressionLevel: 9 })
        .toFile(path.join(IOS_APPICON_DIR, filename));
      images.push({
        size: `${size}x${size}`,
        idiom: idiom || "iphone",
        filename,
        scale: `${scale}x`,
      });
    }
  }

  const contents = {
    images,
    info: { version: 1, author: "xcode" },
  };
  await fs.promises.writeFile(
    path.join(IOS_APPICON_DIR, "Contents.json"),
    JSON.stringify(contents, null, 2)
  );
}

async function main() {
  const arg = process.argv[2];
  let absInput;
  if (!arg || arg === "--auto") {
    await ensureDir(path.resolve(__dirname, "..", "assets", "source"));
    const autoLogo = await generateProceduralLogo();
    absInput = path.resolve(__dirname, "..", "assets", "source", "logo.png");
    await sharp(autoLogo).png().toFile(absInput);
    console.log("ℹ️  Generated procedural logo:", absInput);
  } else {
    absInput = path.resolve(process.cwd(), arg);
    if (!fs.existsSync(absInput)) {
      console.error(`Input not found: ${absInput}`);
      process.exit(1);
    }
  }

  await ensureDir(OUTPUT_DIR);
  await generateIcon(absInput);
  await generateSplash(absInput);
  await generateAndroidAdaptive(absInput);
  await generateIosAppIcon(absInput);
  console.log("✅ Assets generated in:", OUTPUT_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
