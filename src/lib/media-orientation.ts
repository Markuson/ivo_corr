export interface MediaSize {
  width: number;
  height: number;
}

export interface MediaRun<T> {
  portrait: boolean;
  items: T[];
}

/** Reads the output size from a Cloudinary `fl_getinfo` response. */
export function parseMediaSize(body: unknown): MediaSize | null {
  if (typeof body !== "object" || body === null || !("output" in body)) {
    return null;
  }
  const { output } = body;
  if (
    typeof output !== "object" ||
    output === null ||
    !("width" in output) ||
    !("height" in output) ||
    typeof output.width !== "number" ||
    typeof output.height !== "number"
  ) {
    return null;
  }
  return { width: output.width, height: output.height };
}

// Shared by all pages of a build, so each file is only looked up once.
const portraitLookups = new Map<string, Promise<boolean>>();

async function lookUpPortrait(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const size = parseMediaSize(await response.json());
    if (!size) throw new Error("unexpected response");
    return size.height > size.width;
  } catch (error) {
    // Never break the build over a layout hint: use the default columns.
    console.warn(`Could not read the media size from ${url}:`, error);
    portraitLookups.delete(url);
    return false;
  }
}

/** Whether a Cloudinary image or GIF is taller than it is wide. */
export function isPortrait(
  cloudName: string,
  publicId: string,
): Promise<boolean> {
  // pg_1,f_jpg: without them Cloudinary returns the GIF itself, not its info.
  const url = `https://res.cloudinary.com/${cloudName}/image/upload/fl_getinfo,pg_1,f_jpg/${publicId}`;
  const known = portraitLookups.get(url);
  if (known) return known;
  const lookup = lookUpPortrait(url);
  portraitLookups.set(url, lookup);
  return lookup;
}

/** Splits items into consecutive runs of the same orientation, in order. */
export function groupByOrientation<T>(
  items: readonly T[],
  portraits: readonly boolean[],
): MediaRun<T>[] {
  const runs: MediaRun<T>[] = [];
  items.forEach((item, index) => {
    const portrait = portraits[index] ?? false;
    const current = runs.at(-1);
    if (current?.portrait === portrait) {
      current.items.push(item);
    } else {
      runs.push({ portrait, items: [item] });
    }
  });
  return runs;
}
