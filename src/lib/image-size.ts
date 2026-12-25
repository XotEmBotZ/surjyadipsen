import path from "node:path";
import { cache } from "react";
import sharp from "sharp";

const FALLBACK_DIMENSIONS = { width: 1200, height: 675 };

export const getImageDimensions = cache(
  async (src: string): Promise<{ width: number; height: number }> => {
    if (!src || !src.startsWith("/")) {
      return FALLBACK_DIMENSIONS;
    }

    try {
      const publicRoot = path.resolve(process.cwd(), "public");
      const filePath = path.resolve(publicRoot, `.${src}`);
      if (!filePath.startsWith(`${publicRoot}${path.sep}`)) {
        return FALLBACK_DIMENSIONS;
      }

      const metadata = await sharp(filePath).metadata();
      if (metadata.width && metadata.height) {
        return { width: metadata.width, height: metadata.height };
      }
    } catch {
      // Fall back to default aspect ratio if file metadata cannot be read.
    }

    return FALLBACK_DIMENSIONS;
  }
);
