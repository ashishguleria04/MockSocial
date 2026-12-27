import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/** A time the way message timestamps are written, e.g. "09:41". Defaults to now. */
export const clock = (date = new Date()) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/**
 * Reads an image file as a data URL, scaled down to what a phone screen can
 * show. Mockups live in localStorage and share links, where a raw camera photo
 * would not fit.
 */
export async function readImage(file: File, maxSize = 1080): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/webp", 0.86);
}
