/** The URL the browser should load for a file path from the catalogue. File names may hold
 *  characters with a meaning in URLs ("#" in "f#maj"), so each part is encoded. */
export function audioUrl(src: string): string {
  return src.split("/").map(encodeURIComponent).join("/");
}
