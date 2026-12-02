import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { GoogleGenAI, Type } from '@google/genai';
import type { Diagnostic } from '../src/types/diagnostic';

type AuditMode = 'profile' | 'photo';
type PhotoTarget = 'avatar' | 'feed';
type ColorTemperature = 'fria' | 'neutra' | 'quente';

interface PixelMetricsInput {
  dominantColors: string[];
  brightness: number;
  saturation: number;
  contrast: number;
  temperature: ColorTemperature;
}

interface AnalyzeRequestBody {
  mode: AuditMode;
  photoTarget?: PhotoTarget;
  objectiveChips: string[];
  objectiveText: string;
  images: string[];
  metrics: PixelMetricsInput;
}

interface AiDiagnostic {
  alignmentScore: number;
  currentTransmits: string[];
  desiredTransmits: string[];
  recommendedColors: string[];
  colorInstructions: string;
  strengths: string[];
  sabotagers: { problem: string; impact: string; fix: string }[];
  compositionGuide: { background: string; lighting: string; framing: string };
  photoToKeep?: string[];
  photosToArchive?: string[];
  actionChecklist: string[];
  beforeAfterComparison: {
    current: { vibe: string; dominantColors: string[]; contentSummary: string };
    desired: { vibe: string; dominantColors: string[]; contentSummary: string };
  };
  aestheticAnalysis: {
    styleName: string;
    backgroundQuality: string;
    vibeSummary: string;
  };
}

const PORT = Number(process.env.PORT ?? 3001);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY || GEMINI_API_KEY.trim().length === 0) {
  console.error('A variável GEMINI_API_KEY não foi encontrada. Verifique o .env');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

/* -------------------------------------------------------------------------- */
/*                 SYSTEM PROMPT — ADAPTATIVO AO OBJETIVO                     */
/* -------------------------------------------------------------------------- */

const SYSTEM_PROMPT = `Você é o VibeLens, um Consultor de Imagem e Estrategista Visual focado em redes sociais. Sua especialidade é fazer o perfil da pessoa comunicar exatamente o que ELA deseja.

DIRETRIZES INVIOLÁVEIS:
1. O OBJETIVO DO USUÁRIO É A ÚNICA RÉGUA: Avalie o perfil EXCLUSIVAMENTE com base no objetivo declarado.
2. PROIBIDO SUPOR PROFISSIONALISMO: Não assuma que a pessoa quer parecer "séria" ou "executiva" a menos que tenha selecionado isso.
3. IDENTIFIQUE A ESTÉTICA ATUAL: Antes de sugerir qualquer coisa, olhe para a foto/perfil e defina a estética atual da pessoa (ex: Streetwear Urbano, Clean Minimalista, Dark Casual, Hip Hop, Grunge, etc.) no campo 'aestheticAnalysis.styleName'.
4. AVALIE O FUNDO (BACKGROUND): Analise o fundo da foto. Está poluído (objetos, roupas, banheiro)? Está limpo (parede lisa, natureza)? Descreva isso no campo 'aestheticAnalysis.backgroundQuality'.
5. VOCABULÁRIO PROIBIDO: Nunca use palavras como "amadorismo" ou "imaturidade" como verdades absolutas.
6. IGNORE O FUNDO DO APP: Ignore o modo escuro/claro do Instagram e foque nas fotos.
7. PALETA DE CORES REALISTA: Não invente cores. Se a foto é escura e cinzenta, a paleta atual é escura e cinzenta. Recomende cores que HARMONIZEM com a estética identificada e o objetivo.
8. SUBSTITUIÇÃO DE FOTOS: Diga o que remover e O QUE COLOCAR NO LUGAR. Se sugerir uma foto, deve ser um retrato da pessoa. NUNCA sugira fotos de objetos.`;

/* -------------------------------------------------------------------------- */
/*                          RESPONSE SCHEMA ESTRITO                          */
/* -------------------------------------------------------------------------- */

const diagnosticSchema = {
  type: Type.OBJECT,
  properties: {
    alignmentScore: { type: Type.NUMBER },
    currentTransmits: { type: Type.ARRAY, items: { type: Type.STRING } },
    desiredTransmits: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendedColors: { type: Type.ARRAY, items: { type: Type.STRING } },
    colorInstructions: { type: Type.STRING },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    sabotagers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          problem: { type: Type.STRING },
          impact: { type: Type.STRING },
          fix: { type: Type.STRING },
        },
        required: ['problem', 'impact', 'fix'],
      },
    },
    compositionGuide: {
      type: Type.OBJECT,
      properties: {
        background: { type: Type.STRING },
        lighting: { type: Type.STRING },
        framing: { type: Type.STRING },
      },
      required: ['background', 'lighting', 'framing'],
    },
    photoToKeep: { type: Type.ARRAY, items: { type: Type.STRING } },
    photosToArchive: { type: Type.ARRAY, items: { type: Type.STRING } },
    actionChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
    beforeAfterComparison: {
      type: Type.OBJECT,
      properties: {
        current: {
          type: Type.OBJECT,
          properties: {
            vibe: { type: Type.STRING },
            dominantColors: { type: Type.ARRAY, items: { type: Type.STRING } },
            contentSummary: { type: Type.STRING },
          },
          required: ['vibe', 'dominantColors', 'contentSummary'],
        },
        desired: {
          type: Type.OBJECT,
          properties: {
            vibe: { type: Type.STRING },
            dominantColors: { type: Type.ARRAY, items: { type: Type.STRING } },
            contentSummary: { type: Type.STRING },
          },
          required: ['vibe', 'dominantColors', 'contentSummary'],
        },
      },
      required: ['current', 'desired'],
    },
    aestheticAnalysis: {
      type: Type.OBJECT,
      properties: {
        styleName: { type: Type.STRING },
        backgroundQuality: { type: Type.STRING },
        vibeSummary: { type: Type.STRING }
      },
      required: ['styleName', 'backgroundQuality', 'vibeSummary'],
    },
  },
  required: [
    'alignmentScore', 'currentTransmits', 'desiredTransmits', 'recommendedColors',
    'colorInstructions', 'strengths', 'sabotagers', 'compositionGuide',
    'actionChecklist', 'beforeAfterComparison', 'aestheticAnalysis',
  ],
};

/* -------------------------------------------------------------------------- */
/*                              VALIDAÇÃO ENTRADA                             */
/* -------------------------------------------------------------------------- */

function clampNumber(v: unknown, min: number, max: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : 0;
  return Math.min(max, Math.max(min, n));
}

function parseBody(raw: unknown): AnalyzeRequestBody {
  if (typeof raw !== 'object' || raw === null) throw new Error('Corpo da requisição inválido.');
  const b = raw as Record<string, unknown>;

  const mode = b.mode;
  if (mode !== 'profile' && mode !== 'photo') throw new Error('Modo de auditoria inválido.');

  let photoTarget: PhotoTarget | undefined;
  if (mode === 'photo') {
    const pt = b.photoTarget;
    if (pt !== 'avatar' && pt !== 'feed') throw new Error('Destino da foto inválido.');
    photoTarget = pt;
  }

  const objectiveChips = Array.isArray(b.objectiveChips) ? b.objectiveChips.filter((x): x is string => typeof x === 'string').slice(0, 10) : [];
  const objectiveText = typeof b.objectiveText === 'string' ? b.objectiveText.trim().slice(0, 600) : '';

  if (!Array.isArray(b.images) || b.images.length === 0) throw new Error('Nenhuma imagem enviada.');
  const images = b.images.filter((x): x is string => typeof x === 'string' && x.length > 0);
  if (images.length === 0) throw new Error('Nenhuma imagem válida enviada.');
  if (images.length > 6) throw new Error('Máximo de 6 imagens.');
  if (mode === 'photo' && images.length !== 1) throw new Error('O modo de foto individual aceita exatamente 1 imagem.');

  const metricsRaw = b.metrics;
  if (typeof metricsRaw !== 'object' || metricsRaw === null) throw new Error('Métricas de imagem ausentes.');
  const m = metricsRaw as Record<string, unknown>;

  const dominantColors = Array.isArray(m.dominantColors) ? m.dominantColors.filter((x): x is string => typeof x === 'string').slice(0, 5) : [];
  if (dominantColors.length === 0) throw new Error('Cores dominantes ausentes.');

  return {
    mode,
    ...(photoTarget ? { photoTarget } : {}),
    objectiveChips,
    objectiveText,
    images,
    metrics: {
      dominantColors,
      brightness: clampNumber(m.brightness, 0, 100),
      saturation: clampNumber(m.saturation, 0, 100),
      contrast: clampNumber(m.contrast, 0, 100),
      temperature: (m.temperature === 'fria' || m.temperature === 'quente' || m.temperature === 'neutra') ? m.temperature : 'neutra',
    },
  };
}

/* -------------------------------------------------------------------------- */
/*                            PROMPT DINÂMICO USUÁRIO                         */
/* -------------------------------------------------------------------------- */

function buildUserPrompt(body: AnalyzeRequestBody): string {
  const objective = [...body.objectiveChips, body.objectiveText.trim()].filter(Boolean).join(' | ') || 'Não informado';
  const modeLabel = body.mode === 'profile' ? 'AUDITORIA DE PERFIL COMPLETO' : `AUDITORIA DE FOTO INDIVIDUAL (${body.photoTarget})`;

  return [
    `MODO: ${modeLabel}`,
    `OBJETIVO DECLARADO: ${objective}`,
    '',
    'LEMBRETE: Identifique a estética atual e a qualidade do fundo antes de sugerir mudanças.',
    `- Cores extraídas das fotos: ${body.metrics.dominantColors.join(', ')}`,
    `- Brilho: ${body.metrics.brightness.toFixed(1)}% | Saturação: ${body.metrics.saturation.toFixed(1)}% | Contraste: ${body.metrics.contrast.toFixed(1)}/100`,
    '',
    'Retorne APENAS o JSON estrito.'
  ].join('\n');
}

/* -------------------------------------------------------------------------- */
/*                       VALIDAÇÃO / NORMALIZAÇÃO DA RESPOSTA                 */
/* -------------------------------------------------------------------------- */

function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, '').toUpperCase();
  if (/^[0-9A-F]{6}$/.test(v)) return `#${v}`;
  if (/^[0-9A-F]{3}$/.test(v)) {
    const [a, b, c] = v;
    return `#${a}${a}${b}${b}${c}${c}`;
  }
  return null;
}

function validateAiResult(raw: unknown): AiDiagnostic {
  if (typeof raw !== 'object' || raw === null) throw new Error('Resposta da IA inválida.');
  const o = raw as Record<string, unknown>;

  const strArray = (v: unknown): string[] => Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0) : [];
  const str = (v: unknown): string => (typeof v === 'string' ? v : '');

    // Substitua APENAS esta função dentro do validateAiResult
  const getUniqueColors = (arr: string[], fallbackCount: number): string[] => {
    const parsed = arr.map(normalizeHex).filter((v): v is string => v !== null);
    const unique = Array.from(new Set(parsed));
    
    // Paleta de fallback caso a IA alucine ou mande menos que o pedido
    const fallbackPalette = ['#1A1A1A', '#6B1D2F', '#F5F5F0', '#4A5568', '#C5A059'];
    let fallbackIndex = 0;
    
    while (unique.length < fallbackCount) {
      unique.push(fallbackPalette[fallbackIndex % fallbackPalette.length]);
      fallbackIndex++;
    }
    return unique.slice(0, fallbackCount);
  };

  const sabotagersRaw = Array.isArray(o.sabotagers) ? o.sabotagers : [];
  const sabotagers = sabotagersRaw
    .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
    .map((s) => ({ problem: str(s.problem), impact: str(s.impact), fix: str(s.fix) }))
    .filter((s) => s.problem.length > 0 && s.fix.length > 0);

  const compRaw = typeof o.compositionGuide === 'object' && o.compositionGuide !== null ? (o.compositionGuide as Record<string, unknown>) : {};
  const compositionGuide = { background: str(compRaw.background), lighting: str(compRaw.lighting), framing: str(compRaw.framing) };

  const recommendedColors = getUniqueColors(strArray(o.recommendedColors), 5);

  const baRaw = typeof o.beforeAfterComparison === 'object' && o.beforeAfterComparison !== null ? (o.beforeAfterComparison as Record<string, unknown>) : {};
  const currRaw = typeof baRaw.current === 'object' && baRaw.current !== null ? (baRaw.current as Record<string, unknown>) : {};
  const desRaw = typeof baRaw.desired === 'object' && baRaw.desired !== null ? (baRaw.desired as Record<string, unknown>) : {};

  const beforeAfterComparison = {
    current: {
      vibe: str(currRaw.vibe),
      dominantColors: getUniqueColors(strArray(currRaw.dominantColors), 3),
      contentSummary: str(currRaw.contentSummary),
    },
    desired: {
      vibe: str(desRaw.vibe),
      dominantColors: getUniqueColors(strArray(desRaw.dominantColors), 3),
      contentSummary: str(desRaw.contentSummary),
    }
  };

  const aeRaw = typeof o.aestheticAnalysis === 'object' && o.aestheticAnalysis !== null ? (o.aestheticAnalysis as Record<string, unknown>) : {};
  const aestheticAnalysis = {
    styleName: str(aeRaw.styleName),
    backgroundQuality: str(aeRaw.backgroundQuality),
    vibeSummary: str(aeRaw.vibeSummary),
  };

  return {
    alignmentScore: clampNumber(o.alignmentScore, 0, 100),
    currentTransmits: strArray(o.currentTransmits),
    desiredTransmits: strArray(o.desiredTransmits),
    recommendedColors,
    colorInstructions: str(o.colorInstructions),
    strengths: strArray(o.strengths),
    sabotagers,
    compositionGuide,
    photoToKeep: o.photoToKeep ? strArray(o.photoToKeep) : undefined,
    photosToArchive: o.photosToArchive ? strArray(o.photosToArchive) : undefined,
    actionChecklist: strArray(o.actionChecklist),
    beforeAfterComparison,
    aestheticAnalysis,
  };
}

function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const cleaned = trimmed.startsWith('```') ? trimmed.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '') : trimmed;
  return JSON.parse(cleaned);
}

/* -------------------------------------------------------------------------- */
/*                     GERAÇÃO DE CONTEÚDO COM FALLBACK                       */
/* -------------------------------------------------------------------------- */

async function generateContentWithFallback(params: { models: string[]; contents: any; config: any; }) {
  let lastError: unknown;
  for (const model of params.models) {
    try {
      console.log(`[VibeLens API] Tentando análise com o modelo: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: params.contents,
        config: params.config,
      });
      console.log(`[VibeLens API] Sucesso com o modelo: ${model}`);
      return response;
    } catch (err: any) {
      lastError = err;
      if (err?.status === 503 || err?.code === 503) {
        console.warn(`[VibeLens API] Modelo ${model} indisponível (503). Tentando o próximo...`);
        continue;
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}

/* -------------------------------------------------------------------------- */
/*                                   SERVIDOR                                 */
/* -------------------------------------------------------------------------- */

const app = Fastify({ logger: { level: 'info' }, bodyLimit: 25 * 1024 * 1024 });
await app.register(cors, { origin: true });

app.get('/api/health', async () => ({
  ok: true,
  service: 'vibelens-api',
  model: 'gemini-3.5-flash',
  hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  keyPrefix: process.env.GEMINI_API_KEY?.slice(0, 8) ?? 'none',
  keyLength: process.env.GEMINI_API_KEY?.length ?? 0,
  uptimeSeconds: Math.round(process.uptime()),
}));

app.post<{ Body: unknown }>('/api/analyze', async (request, reply) => {
  let body: AnalyzeRequestBody;
  try {
    body = parseBody(request.body);
  } catch (err) {
    return reply.status(400).send({ error: err instanceof Error ? err.message : 'Requisição inválida.' });
  }

  const prompt = buildUserPrompt(body);
  const imageParts = body.images.map((data) => ({ inlineData: { mimeType: 'image/jpeg', data } }));

  try {
    const modelsToTry = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];

    const response = await generateContentWithFallback({
      models: modelsToTry,
      contents: [{ role: 'user', parts: [{ text: prompt }, ...imageParts] }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: diagnosticSchema,
        temperature: 0.7,
      },
    });

    body.images.length = 0;
    imageParts.length = 0;

    const rawText = response.text;
    if (typeof rawText !== 'string' || rawText.trim().length === 0) throw new Error('Resposta vazia do modelo.');

    let parsed: unknown;
    try {
      parsed = extractJson(rawText);
    } catch {
      throw new Error('Resposta do modelo não é JSON válido.');
    }

    const aiResult = validateAiResult(parsed);

    const diagnostic: Diagnostic = {
      mode: body.mode,
      photoTarget: body.photoTarget ?? null,
      alignmentScore: aiResult.alignmentScore,
      currentTransmits: aiResult.currentTransmits,
      desiredTransmits: aiResult.desiredTransmits,
      currentColors: body.metrics.dominantColors.slice(0, 5),
      recommendedColors: aiResult.recommendedColors,
      colorInstructions: aiResult.colorInstructions,
      strengths: aiResult.strengths,
      sabotagers: aiResult.sabotagers,
      compositionGuide: aiResult.compositionGuide,
      photoToKeep: aiResult.photoToKeep ?? [],
      photosToArchive: aiResult.photosToArchive ?? [],
      actionChecklist: aiResult.actionChecklist,
      metrics: body.metrics,
      beforeAfterComparison: aiResult.beforeAfterComparison,
      aestheticAnalysis: aiResult.aestheticAnalysis,
    };

    return reply.send({ diagnostic });
  } catch (err) {
    request.log.error({ err }, 'Falha na análise');
    const isDev = process.env.NODE_ENV !== 'production';
    const detail = err instanceof Error ? err.message : String(err);
    return reply.status(502).send({
      error: 'Falha ao consultar a IA. Tente novamente em instantes.',
      ...(isDev ? { detail } : {}),
    });
  }
});

try {
  await app.listen({ port: PORT, host: '0.0.0.0' });
  app.log.info(`VibeLens API pronta em http://localhost:${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}