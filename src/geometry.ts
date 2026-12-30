export type ConstellationPoint = { x: number; y: number };
export type ConstellationGeometry = {
  points: ConstellationPoint[];
  edges: Array<[number, number]>;
};

let geometryPromise: Promise<ConstellationGeometry> | null = null;

async function extractGeometry(): Promise<ConstellationGeometry> {
  const image = new Image();
  image.src = '/cosmic-source.webp';
  await image.decode();

  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas is unavailable.');
  context.drawImage(image, 0, 0, width, height);

  const pixels = context.getImageData(0, 0, width, height).data;
  const gold = new Uint8Array(width * height);
  const score = new Float32Array(width * height);
  const candidates: Array<{ x: number; y: number }> = [];

  for (let y = 25; y < 670; y += 1) {
    for (let x = 370; x < 910; x += 1) {
      const offset = (y * width + x) * 4;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      const max = Math.max(red, green, blue);
      const min = Math.min(red, green, blue);
      const saturation = (max - min) / Math.max(max, 1);
      const isGold = red > green * 1.1 && green > blue * 1.16 && red > 82 && green > 50 && saturation > 0.22;
      if (!isGold) continue;
      const index = y * width + x;
      gold[index] = 1;
      score[index] = red - green * 0.38 - blue * 0.3;
    }
  }

  // Detect bright local maxima, then apply a seven-pixel non-maximum spacing rule.
  for (let y = 28; y < 667; y += 1) {
    for (let x = 373; x < 907; x += 1) {
      const index = y * width + x;
      const value = score[index];
      if (value <= 56) continue;
      let isPeak = true;
      for (let dy = -3; dy <= 3 && isPeak; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (score[(y + dy) * width + x + dx] > value) {
            isPeak = false;
            break;
          }
        }
      }
      if (isPeak) candidates.push({ x, y });
    }
  }

  candidates.sort((a, b) => a.y - b.y || a.x - b.x);
  const selected: Array<{ x: number; y: number }> = [];
  for (const candidate of candidates) {
    const spaced = selected.every((point) => {
      const dx = candidate.x - point.x;
      const dy = candidate.y - point.y;
      return dx * dx + dy * dy >= 49;
    });
    if (spaced) selected.push(candidate);
    if (selected.length === 500) break;
  }

  const points = selected.map(({ x, y }) => ({ x: x / width, y: y / height }));
  const edges: Array<[number, number]> = [];
  for (let first = 0; first < selected.length; first += 1) {
    for (let second = first + 1; second < selected.length; second += 1) {
      const a = selected[first];
      const b = selected[second];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (Math.hypot(dx, dy) > 27) continue;

      let goldSamples = 0;
      for (let sample = 0; sample < 17; sample += 1) {
        const t = 0.12 + (0.76 * sample) / 16;
        const x = Math.max(0, Math.min(width - 1, Math.round(a.x + dx *t)));
        const y = Math.max(0, Math.min(height - 1, Math.round(a.y + dy *t)));
        goldSamples += gold[y * width + x];
      }
      if (goldSamples / 17 >= 0.39) edges.push([first, second]);
    }
  }

  return { points, edges };
}

export function loadConstellationGeometry(): Promise<ConstellationGeometry> {
  if (!geometryPromise) {
    geometryPromise = extractGeometry().catch((error: unknown) => {
      geometryPromise = null;
      throw error;
    });
  }
  return geometryPromise;
}
