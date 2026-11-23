import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { ImagePickerAsset } from "expo-image-picker";
import type { PreparedImage } from "@/types/caption";
import { MAX_PHOTO_SIZE_BYTES } from "@/constants";

export async function prepareCaptionImage(
  photo: ImagePickerAsset,
): Promise<PreparedImage> {
  if (photo.fileSize && photo.fileSize > MAX_PHOTO_SIZE_BYTES) {
    throw new Error("Choose a photo smaller than 10 MB.");
  }
  const image = ImageManipulator.manipulate(photo.uri);
  if (Math.max(photo.width, photo.height) > 1280) {
    image.resize(
      photo.width >= photo.height ? { width: 1280 } : { height: 1280 },
    );
  }
  const rendered = await image.renderAsync();
  const result = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.75,
    base64: true,
  });
  if (
    !result.base64 ||
    result.base64.length > Math.ceil((2 * 1024 * 1024) / 3) * 4
  ) {
    throw new Error(
      "This photo is too detailed. Choose a smaller photo and try again.",
    );
  }
  return { data: result.base64, mimeType: "image/jpeg" };
}
