import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  facebookImageList,
  menuScans,
  restaurantImageList,
} from "@/lib/images";

function readImageSize(path: string): { width: number; height: number } {
  const buffer = readFileSync(path);

  if (
    buffer.length > 24 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    const startOfFrame = new Set([
      0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd,
      0xce, 0xcf,
    ]);
    let offset = 2;
    while (offset < buffer.length - 9) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }

      let marker = buffer[offset + 1];
      while (marker === 0xff) {
        offset += 1;
        marker = buffer[offset + 1];
      }
      offset += 2;

      if (
        marker === 0x01 ||
        marker === 0xd8 ||
        marker === 0xd9 ||
        (marker >= 0xd0 && marker <= 0xd7)
      ) {
        continue;
      }

      const length = buffer.readUInt16BE(offset);
      if (startOfFrame.has(marker)) {
        return {
          height: buffer.readUInt16BE(offset + 3),
          width: buffer.readUInt16BE(offset + 5),
        };
      }
      offset += length;
    }
  }

  throw new Error(`Unsupported image format: ${path}`);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("supplied image files", () => {
  it("contains exactly the sixteen supplied files plus six Facebook page files", () => {
    const files = walk(join(process.cwd(), "public", "images")).map((file) =>
      relative(join(process.cwd(), "public", "images"), file).replaceAll(
        "\\",
        "/",
      ),
    );
    expect(files.sort()).toEqual(
      [
        "facebook/cover-sandwich.jpg",
        "facebook/promo-big-show.jpg",
        "facebook/promo-cotto-fromage.jpg",
        "facebook/promo-iskandar.jpg",
        "facebook/promo-seafood-tahina.jpg",
        "facebook/promo-shanghai.jpg",
        "menu/01-burgers.jpg",
        "menu/02-chicken.jpg",
        "menu/03-meat.jpg",
        "menu/04-liver.png",
        "menu/05-fish.jpg",
        "menu/06-mixes.png",
        "menu/07-mouslim-meals.png",
        "menu/08-quarter-kilo.png",
        "menu/09-kids-meals.png",
        "menu/10-sides.jpg",
        "menu/11-combo-desserts.png",
        "restaurant/01-storefront.jpg",
        "restaurant/02-interior-dining.jpg",
        "restaurant/03-food-tray.jpg",
        "restaurant/04-kids-area.jpg",
        "restaurant/05-brick-dining.jpg",
      ].sort(),
    );
  });

  it("records the real dimensions of every mapped image", () => {
    for (const image of [
      ...menuScans,
      ...restaurantImageList,
      ...facebookImageList,
    ]) {
      const file = join(process.cwd(), "public", image.src);
      const size = readImageSize(file);
      expect(size, image.src).toEqual({
        width: image.width,
        height: image.height,
      });
    }
  });

  it("keeps every mapped file large enough for production use", () => {
    for (const image of [
      ...menuScans,
      ...restaurantImageList,
      ...facebookImageList,
    ]) {
      const file = join(process.cwd(), "public", image.src);
      expect(statSync(file).size, image.src).toBeGreaterThan(20_000);
    }
  });
});
