import type { ColorTemperature, PixelMetrics } from '../types/diagnostic';

const MAX_DIMENSION = 1080;
const JPEG_QUALITY = 0.85;
const SAMPLE_STEP = 2;
const QUANT_SHIFT = 4;

export type PixelAnalyzerStage = 'resize' | 'metrics';

export interface AnalyzedImage {
  base64: string;
  mimeType: 'image/jpeg';
}

export interface ImageAnalysisResult {
  images: AnalyzedImage[];
  metrics: PixelMetrics;
}

interface HistogramBin {
  count: number;
  rSum: number;
  gSum: number;
  bSum: number;
}

interface RawMetrics {
  histogram: Map<number, HistogramBin>;
  brightnessSum: number;
  saturationSum: number;
  luminanceSqSum: number;
  redSum: number;
  blueSum: number;
  pixelCount: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number): string =>
    clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível carregar a imagem selecionada.'));
    };
    img.src = url;
  });
}

function resizeToCanvas(img: HTMLImageElement): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const largest = Math.max(img.width, img.height);
  const scale = largest > MAX_DIMENSION ? MAX_DIMENSION / largest : 1;
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D não suportado neste navegador.');
  ctx.drawImage(img, 0, 0, width, height);
  return { canvas, ctx };
}

function computeRawMetrics(imageData: ImageData): RawMetrics {
  const { data, width, height } = imageData;
  const histogram = new Map<number, HistogramBin>();
  let brightnessSum = 0;
  let saturationSum = 0;
  let luminanceSqSum = 0;
  let redSum = 0;
  let blueSum = 0;
  let pixelCount = 0;

  // CORTE INTELIGENTE: Ignorar 15% do topo (header do Instagram) e 10% das laterais
  const marginX = Math.floor(width * 0.10);
  const marginY = Math.floor(height * 0.15);

  for (let y = marginY; y < height - marginY; y += SAMPLE_STEP) {
    for (let x = marginX; x < width - marginX; x += SAMPLE_STEP) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

      // FILTRO ANTI-UI: Se a cor for muito escura (fundo do IG), ignora.
      // A menos que a imagem inteira seja escura (o que é raro).
      if (luminance < 15 && (r < 20 && g < 20 && b < 20)) {
        continue; 
      }

      brightnessSum += luminance;
      luminanceSqSum += luminance * luminance;
      redSum += r;
      blueSum += b;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      saturationSum += sat * 100;

      const key = ((r >> QUANT_SHIFT) << 8) | ((g >> QUANT_SHIFT) << 4) | (b >> QUANT_SHIFT);
      const bin = histogram.get(key);
      if (bin) {
        bin.count += 1;
        bin.rSum += r;
        bin.gSum += g;
        bin.bSum += b;
      } else {
        histogram.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
      }
      pixelCount += 1;
    }
  }

  // Fallback: se o filtro cortar tudo (ex: foto no breu), faz uma passada normal
  if (pixelCount === 0) {
    for (let y = 0; y < height; y += SAMPLE_STEP) {
      for (let x = 0; x < width; x += SAMPLE_STEP) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        brightnessSum += luminance;
        luminanceSqSum += luminance * luminance;
        redSum += r;
        blueSum += b;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        saturationSum += (max === 0 ? 0 : (max - min) / max) * 100;
        const key = ((r >> QUANT_SHIFT) << 8) | ((g >> QUANT_SHIFT) << 4) | (b >> QUANT_SHIFT);
        const bin = histogram.get(key);
        if (bin) { bin.count += 1; bin.rSum += r; bin.gSum += g; bin.bSum += b; }
        else { histogram.set(key, { count: 1, rSum: r, gSum: g, bSum: b }); }
        pixelCount += 1;
      }
    }
  }

  return { histogram, brightnessSum, saturationSum, luminanceSqSum, redSum, blueSum, pixelCount };
}

export async function analyzeImages(
  files: File[],
  onStage?: (stage: PixelAnalyzerStage) => void,
): Promise<ImageAnalysisResult> {
  if (files.length === 0) throw new Error('Nenhuma imagem fornecida para análise.');

  onStage?.('resize');

  const images: AnalyzedImage[] = [];
  const mergedHistogram = new Map<number, HistogramBin>();
  let totalBrightness = 0;
  let totalSaturation = 0;
  let totalLuminanceSq = 0;
  let totalRed = 0;
  let totalBlue = 0;
  let totalPixels = 0;

  for (const file of files) {
    if (!file.type.startsWith('image/')) throw new Error(`O arquivo "${file.name}" não é uma imagem válida.`);

    const img = await loadImage(file);
    const { canvas, ctx } = resizeToCanvas(img);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const raw = computeRawMetrics(imageData);

    for (const [key, bin] of raw.histogram) {
      const existing = mergedHistogram.get(key);
      if (existing) {
        existing.count += bin.count;
        existing.rSum += bin.rSum;
        existing.gSum += bin.gSum;
        existing.bSum += bin.bSum;
      } else {
        mergedHistogram.set(key, { count: bin.count, rSum: bin.rSum, gSum: bin.gSum, bSum: bin.bSum });
      }
    }

    totalBrightness += raw.brightnessSum;
    totalSaturation += raw.saturationSum;
    totalLuminanceSq += raw.luminanceSqSum;
    totalRed += raw.redSum;
    totalBlue += raw.blueSum;
    totalPixels += raw.pixelCount;

    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    const commaIndex = dataUrl.indexOf(',');
    if (commaIndex === -1) throw new Error('Falha ao converter a imagem para Base64.');
    images.push({ base64: dataUrl.slice(commaIndex + 1), mimeType: 'image/jpeg' });
  }

  onStage?.('metrics');

  if (totalPixels === 0) throw new Error('Não foi possível extrair métricas das imagens.');

  const avgLuminance = totalBrightness / totalPixels;
  const brightness = clamp((avgLuminance / 255) * 100, 0, 100);
  const saturation = clamp(totalSaturation / totalPixels, 0, 100);
  const variance = totalLuminanceSq / totalPixels - avgLuminance * avgLuminance;
  const stdDev = Math.sqrt(Math.max(0, variance));
  const contrast = clamp((stdDev / 127.5) * 100, 0, 100);

  const redAvg = totalRed / totalPixels;
  const blueAvg = totalBlue / totalPixels;
  const channelTotal = redAvg + blueAvg;
  const warmth = channelTotal === 0 ? 0 : (redAvg - blueAvg) / channelTotal;
  let temperature: ColorTemperature;
  if (warmth > 0.03) temperature = 'quente';
  else if (warmth < -0.03) temperature = 'fria';
  else temperature = 'neutra';

  const topBins = [...mergedHistogram.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  const dominantColors = topBins.map((bin) =>
    rgbToHex(
      Math.round(bin.rSum / bin.count),
      Math.round(bin.gSum / bin.count),
      Math.round(bin.bSum / bin.count),
    ),
  );
  while (dominantColors.length < 5) {
    dominantColors.push(dominantColors[dominantColors.length - 1] ?? '#3F3F46');
  }

  const round = (v: number): number => Math.round(v * 10) / 10;

  return {
    images,
    metrics: {
      dominantColors,
      brightness: round(brightness),
      saturation: round(saturation),
      contrast: round(contrast),
      temperature,
    },
  };
}