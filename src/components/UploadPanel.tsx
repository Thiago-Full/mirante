import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Trash2,
  Upload,
  User,
  PenLine,
} from 'lucide-react';
import { analyzeImages } from '../engine/pixelAnalyzer';
import type { ImageAnalysisResult } from '../engine/pixelAnalyzer';
import type { AuditMode, PhotoTarget, PixelMetrics } from '../types/diagnostic';

export interface UploadSubmitPayload {
  mode: AuditMode;
  photoTarget: PhotoTarget;
  objectiveChips: string[];
  objectiveText: string;
  files: File[];
  analysis: ImageAnalysisResult;
}

interface UploadPanelProps {
  onSubmit: (payload: UploadSubmitPayload) => void;
  disabled: boolean;
}

interface PreviewFile {
  id: string;
  file: File;
  url: string;
}

const MAX_FILES = 6;

const OBJECTIVE_CHIPS = [
  'Tranquilo / Low-profile',
  'Profissional e Autêntico',
  'Streetwear / Presença',
  'Minimalista / Clean',
  'Sério / Editorial',
  'Criativo / Artístico',
  'Luxo / Sofisticado',
  'Descontraído / Lifestyle',
  'Fitness / Esportivo',
  'Tech / Moderno',
  'Misterioso / Dark',
  'Outro / Personalizado',
] as const;

function MetricBar({ label, value }: { label: string; value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA]">{label}</span>
        <span className="text-sm font-semibold text-[#111827] dark:text-[#FAFAFA]">
          {safe.toFixed(1)}
          <span className="ml-0.5 text-xs font-normal text-[#4B5563] dark:text-[#A1A1AA]">/100</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
        <div className="h-full rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" style={{ width: `${safe}%` }} />
      </div>
    </div>
  );
}

function ColorChip({ hex }: { hex: string }) {
  const safe = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#E4E4E7';
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="h-9 w-9 rounded-lg border border-[#E4E4E7] dark:border-[#27272A]" style={{ backgroundColor: safe }} />
      <span className="font-mono text-[10px] uppercase tracking-wide text-[#4B5563] dark:text-[#A1A1AA]">
        {hex.replace('#', '')}
      </span>
    </div>
  );
}

function MetricsPreview({ metrics }: { metrics: PixelMetrics }) {
  return (
    <div className="mt-4 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#111827] dark:text-[#FAFAFA]">Leitura local (Canvas API)</p>
        <span className="text-xs text-[#4B5563] dark:text-[#A1A1AA]">antes do envio</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {metrics.dominantColors.map((hex, i) => (
          <ColorChip key={`${hex}-${i}`} hex={hex} />
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <MetricBar label="Brilho" value={metrics.brightness} />
        <MetricBar label="Saturação" value={metrics.saturation} />
        <MetricBar label="Contraste" value={metrics.contrast} />
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#A1A1AA]">
        <span className="font-medium text-[#111827] dark:text-[#FAFAFA]">Temperatura:</span>
        <span className="rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] px-2 py-0.5 font-medium capitalize text-[#111827] dark:text-[#FAFAFA]">
          {metrics.temperature}
        </span>
      </div>
    </div>
  );
}

export function UploadPanel({ onSubmit, disabled }: UploadPanelProps) {
  const [mode, setMode] = useState<AuditMode>('profile');
  const [photoTarget, setPhotoTarget] = useState<PhotoTarget>('avatar');
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzingError, setAnalyzingError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previewsRef = useRef<PreviewFile[]>([]);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const previewSignature = previews.map((p) => p.id).join('|');
  useEffect(() => {
    let cancelled = false;
    if (previews.length === 0) {
      setAnalysis(null);
      setAnalyzingError(null);
      setIsAnalyzing(false);
      return () => { cancelled = true; };
    }

    setIsAnalyzing(true);
    setAnalyzingError(null);

    analyzeImages(previews.map((p) => p.file))
      .then((result) => { if (!cancelled) setAnalysis(result); })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAnalysis(null);
          setAnalyzingError(err instanceof Error ? err.message : 'Falha ao processar.');
        }
      })
      .finally(() => { if (!cancelled) setIsAnalyzing(false); });

    return () => { cancelled = true; };
  }, [previewSignature]);

  const changeMode = (next: AuditMode) => {
    if (next === mode) return;
    setValidationError(null);
    if (next === 'photo' && previews.length > 1) {
      const [keep, ...rest] = previews;
      rest.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews(keep ? [keep] : []);
    }
    setMode(next);
  };

  const addFiles = useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (incoming.length === 0) {
      setValidationError('Selecione arquivos de imagem válidos (JPEG ou PNG).');
      return;
    }
    setValidationError(null);

    if (mode === 'photo') {
      setPreviews((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.url));
        const first = incoming[0];
        return [{ id: crypto.randomUUID(), file: first, url: URL.createObjectURL(first) }];
      });
      return;
    }

    setPreviews((prev) => {
      const remaining = MAX_FILES - prev.length;
      if (remaining <= 0) return prev;
      const accepted = incoming.slice(0, remaining);
      return [...prev, ...accepted.map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }))];
    });
  }, [mode]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (id: string) => {
    setPreviews((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
  };

  const clearAll = () => {
    previewsRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    setPreviews([]);
  };

  const toggleChip = (chip: string) => {
    if (chip === 'Outro / Personalizado') {
      if (!chips.includes(chip)) setChips((prev) => [...prev, chip]);
      textareaRef.current?.focus();
      return;
    }
    setChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip],
    );
  };

  const handleSubmit = () => {
    if (disabled || isAnalyzing) return;
    if (previews.length === 0) {
      setValidationError(mode === 'photo' ? 'Envie uma foto.' : 'Envie um print do perfil.');
      return;
    }
    if (!analysis) {
      setValidationError('Aguarde a leitura local da imagem.');
      return;
    }
    if (chips.length === 0 && text.trim().length === 0) {
      setValidationError('Selecione um objetivo ou descreva a impressão desejada.');
      return;
    }
    if (chips.includes('Outro / Personalizado') && text.trim().length < 5) {
      setValidationError('Descreva no campo de texto qual é o seu objetivo personalizado.');
      return;
    }
    setValidationError(null);
    onSubmit({
      mode,
      photoTarget,
      objectiveChips: chips,
      objectiveText: text.trim(),
      files: previews.map((p) => p.file),
      analysis,
    });
  };

  return (
    <div className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-6 shadow-sm sm:p-10 transition-colors duration-300">
      <div className="grid gap-4 sm:grid-cols-2">
        {/* BOTÃO DE PERFIL ANIMADO */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => changeMode('profile')}
          className={`flex items-start gap-4 rounded-2xl border px-5 py-5 text-left transition ${
            mode === 'profile' 
              ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#111827]' 
              : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
          }`}
        >
          <LayoutGrid size={22} strokeWidth={1.75} className={mode === 'profile' ? 'text-white dark:text-[#111827]' : 'text-[#4B5563] dark:text-[#A1A1AA]'} />
          <span>
            <span className="block text-base font-semibold">Auditoria de Perfil</span>
            <span className={`block text-sm mt-1 ${mode === 'profile' ? 'text-[#D4D4D8] dark:text-[#4B5563]' : 'text-[#4B5563] dark:text-[#A1A1AA]'}`}>
              Print do Instagram: avatar, bio, destaques e grid.
            </span>
          </span>
        </motion.button>

        {/* BOTÃO DE FOTO ANIMADO */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => changeMode('photo')}
          className={`flex items-start gap-4 rounded-2xl border px-5 py-5 text-left transition ${
            mode === 'photo' 
              ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#111827]' 
              : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
          }`}
        >
          <Camera size={22} strokeWidth={1.75} className={mode === 'photo' ? 'text-white dark:text-[#111827]' : 'text-[#4B5563] dark:text-[#A1A1AA]'} />
          <span>
            <span className="block text-base font-semibold">Auditoria de Foto</span>
            <span className={`block text-sm mt-1 ${mode === 'photo' ? 'text-[#D4D4D8] dark:text-[#4B5563]' : 'text-[#4B5563] dark:text-[#A1A1AA]'}`}>
              Pré-post ou foto de perfil.
            </span>
          </span>
        </motion.button>
      </div>

      <div className="mt-8">
        {previews.length === 0 ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click(); }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
              dragOver ? 'border-[#18181B] dark:border-[#FAFAFA] bg-[#FAFAFA] dark:bg-[#09090B]' : 'border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-[#121215] shadow-sm border border-[#E4E4E7] dark:border-[#27272A]">
              <Upload size={22} strokeWidth={1.75} className="text-[#4B5563] dark:text-[#A1A1AA]" />
            </div>
            <div>
              <p className="text-base font-semibold text-[#111827] dark:text-[#FAFAFA]">
                {mode === 'photo' ? 'Arraste uma foto ou clique para selecionar' : 'Arraste um ou mais prints do perfil'}
              </p>
              <p className="mt-1 text-sm text-[#4B5563] dark:text-[#A1A1AA]">
                {mode === 'photo' ? '1 imagem · JPEG/PNG · 100% local' : `Até ${MAX_FILES} imagens · JPEG/PNG · 100% local`}
              </p>
            </div>
            <input ref={inputRef} type="file" accept="image/*" multiple={mode === 'profile'} className="hidden" onChange={handleInputChange} />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#111827] dark:text-[#FAFAFA]">
                {previews.length} {previews.length === 1 ? 'imagem carregada' : 'imagens carregadas'}
              </p>
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA] transition hover:text-[#111827] dark:hover:text-[#FAFAFA]">
                <Trash2 size={14} strokeWidth={1.75} /> Remover todas
              </button>
            </div>

            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {previews.map((p) => (
                <li key={p.id} className="group relative overflow-hidden rounded-xl border border-[#E4E4E7] dark:border-[#27272A]">
                  <img src={p.url} alt="Pré-visualização" className="h-32 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(p.id)}
                    className="absolute right-2 top-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-1.5 text-[#111827] dark:text-[#FAFAFA] shadow-sm transition hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]"
                    aria-label="Remover imagem"
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </li>
              ))}
            </ul>

            <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#111827] dark:text-[#FAFAFA] hover:underline">
              <ImagePlus size={14} strokeWidth={1.75} /> Adicionar mais
            </button>
            <input ref={inputRef} type="file" accept="image/*" multiple={mode === 'profile'} className="hidden" onChange={handleInputChange} />

            {isAnalyzing && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] px-4 py-3 text-sm text-[#4B5563] dark:text-[#A1A1AA]">
                <Loader2 size={16} strokeWidth={1.75} className="animate-spin" /> Lendo métricas locais...
              </div>
            )}
            {analyzingError && (
              <p className="mt-5 flex items-center gap-2 text-sm text-[#991B1B] dark:text-[#F87171]">
                <AlertCircle size={14} strokeWidth={1.75} /> {analyzingError}
              </p>
            )}
            {analysis && !isAnalyzing && !analyzingError && <MetricsPreview metrics={analysis.metrics} />}
          </div>
        )}
      </div>

      {mode === 'photo' && (
        <div className="mt-8">
          <p className="text-sm font-semibold text-[#111827] dark:text-[#FAFAFA]">Onde vai usar?</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {/* BOTÕES DE USO ANIMADOS */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setPhotoTarget('avatar')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-medium transition ${
                photoTarget === 'avatar' 
                  ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#111827]' 
                  : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
              }`}
            >
              <User size={16} strokeWidth={1.75} /> Foto de Perfil (Avatar)
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setPhotoTarget('feed')}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-medium transition ${
                photoTarget === 'feed' 
                  ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#111827]' 
                  : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
              }`}
            >
              <ImagePlus size={16} strokeWidth={1.75} /> Post no Feed
            </motion.button>
          </div>
        </div>
      )}

      <div className="mt-8">
        <p className="text-sm font-semibold text-[#111827] dark:text-[#FAFAFA]">Qual impressão você quer transmitir?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {OBJECTIVE_CHIPS.map((chip) => {
            const selected = chips.includes(chip);
            const isOutro = chip === 'Outro / Personalizado';
            return (
              // CHIPS ANIMADOS
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                key={chip}
                type="button"
                onClick={() => toggleChip(chip)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  selected
                    ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#111827]'
                    : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:border-[#D4D4D8] dark:hover:border-[#3F3F46]'
                }`}
              >
                {isOutro && <PenLine size={14} strokeWidth={1.75} />}
                {chip}
              </motion.button>
            );
          })}
        </div>

        <label htmlFor="objetivo" className="mt-6 block text-sm font-semibold text-[#111827] dark:text-[#FAFAFA]">
          {chips.includes('Outro / Personalizado') ? 'Descreva seu objetivo detalhado' : 'Detalhe sua intenção (opcional)'}
        </label>
        <textarea
          id="objetivo"
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={600}
          placeholder="Ex.: quero parecer acessível sem perder autoridade profissional."
          className="mt-2 w-full resize-none rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] px-4 py-3 text-base text-[#111827] dark:text-[#FAFAFA] placeholder:text-[#9CA3AF] dark:placeholder:text-[#52525B] focus:border-[#18181B] dark:focus:border-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#18181B]/10 dark:focus:ring-white/10"
        />
      </div>

      {validationError && (
        <p className="mt-4 flex items-center gap-2 text-sm text-[#991B1B] dark:text-[#F87171]">
          <AlertCircle size={14} strokeWidth={1.75} /> {validationError}
        </p>
      )}

      {/* BOTÃO PRINCIPAL ANIMADO */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        onClick={handleSubmit}
        disabled={disabled || isAnalyzing}
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#18181B] px-6 py-4 text-base font-semibold text-white transition hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:text-[#111827] dark:hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled && <Loader2 size={18} strokeWidth={1.75} className="animate-spin" />}
        {disabled ? 'Gerando diagnóstico...' : 'Gerar Diagnóstico Visual'}
      </motion.button>

      <p className="mt-4 text-center text-xs font-medium text-[#4B5563] dark:text-[#A1A1AA]">
        Zero-Retention: a imagem é lida em memória e descartada após o diagnóstico.
      </p>
    </div>
  );
}