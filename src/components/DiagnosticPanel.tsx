import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  RotateCcw,
  Printer,
  Aperture,
  Shirt,
  Volume2,
  Square,
} from 'lucide-react';
import type { Diagnostic } from '../types/diagnostic';

export type LoadingStage = 'processing' | 'metrics' | 'ai';

interface DiagnosticPanelProps {
  diagnostic: Diagnostic | null;
  loadingStage: LoadingStage | null;
  error: string | null;
  previews: string[];
  onReset: () => void;
}

const STAGE_ORDER: LoadingStage[] = ['processing', 'metrics', 'ai'];

const STAGES: { key: LoadingStage; label: string; detail: string }[] = [
  { key: 'processing', label: 'Redimensionando imagem', detail: 'Máx. 1080px · JPEG 0.85 · 100% em memória local' },
  { key: 'metrics', label: 'Extraindo métricas visuais', detail: 'Cores dominantes, brilho, saturação, contraste e temperatura' },
  { key: 'ai', label: 'Consultando o Diretor de Arte', detail: 'Cruzamento de luz e cor com o objetivo declarado' },
];

// Animações
const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
};

/* ------------------------------- Subcomponentes ---------------------------- */

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <motion.section variants={itemVariants} className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-8 shadow-sm sm:p-10 print:break-inside-avoid print:border-[#ccc] print:shadow-none transition-colors duration-300">
      <header className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">{title}</h2>
        {subtitle && <p className="mt-1 text-base text-[#4B5563] dark:text-[#A1A1AA]">{subtitle}</p>}
      </header>
      {children}
    </motion.section>
  );
}

function CopyableSwatch({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  const safe = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#E4E4E7';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch { /* clipboard indisponível */ }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="group flex w-[76px] flex-col items-center gap-2 rounded-xl border border-transparent p-1.5 transition hover:border-[#E4E4E7] dark:hover:border-[#27272A] print:pointer-events-none"
      title={`Copiar ${hex}`}
    >
      <span className="h-12 w-12 rounded-xl border border-[#E4E4E7] dark:border-[#3F3F46] shadow-sm print:shadow-none" style={{ backgroundColor: safe }} />
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-wide text-[#4B5563] dark:text-[#A1A1AA] group-hover:text-[#111827] dark:group-hover:text-[#FAFAFA]">
        {copied ? <><Check size={12} strokeWidth={2} /> copiado</> : <><ClipboardCopy size={12} strokeWidth={2} /> {hex.replace('#', '')}</>}
      </span>
    </button>
  );
}

function MetricReadout({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] px-5 py-4">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">{label}</p>
      <p className="mt-1.5 text-lg font-semibold text-[#111827] dark:text-[#FAFAFA]">{value}</p>
    </div>
  );
}

function PreviewStrip({ previews }: { previews: string[] }) {
  if (previews.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {previews.map((url, i) => (
        <img key={`${url}-${i}`} src={url} alt={`Imagem ${i + 1}`} className="h-20 w-20 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] object-cover" />
      ))}
    </div>
  );
}

/* --------------------------------- Estados -------------------------------- */

function LoadingView({ stage }: { stage: LoadingStage }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let target = 0;
    if (stage === 'processing') target = 30;
    if (stage === 'metrics') target = 65;
    if (stage === 'ai') target = 95;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        const diff = target - prev;
        if (diff <= 0) return prev + 0.15;
        return prev + Math.max(0.5, diff * 0.15);
      });
    }, 50);

    return () => clearInterval(interval);
  }, [stage]);

  const activeIndex = STAGE_ORDER.indexOf(stage);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-8 shadow-sm sm:p-10 transition-colors duration-300">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">Auditoria em andamento</h2>
          <p className="mt-1 text-base text-[#4B5563] dark:text-[#A1A1AA]">Processamento em memória · nada é salvo em disco.</p>
        </div>
        <span className="text-3xl font-semibold tabular-nums tracking-tight text-[#111827] dark:text-[#FAFAFA]">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="mt-6 h-2.5 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
        <div
          className="h-full rounded-full bg-[#18181B] dark:bg-[#FAFAFA] transition-all duration-300 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>

      <ol className="mt-10 space-y-6">
        {STAGES.map((s, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <li key={s.key} className="flex items-start gap-5">
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm transition-colors duration-500 ${
                  done
                    ? 'border-[#14532D]/30 bg-[#14532D]/10 text-[#14532D] dark:border-[#22C55E]/30 dark:bg-[#22C55E]/10 dark:text-[#4ADE80]'
                    : active
                      ? 'border-[#18181B]/30 bg-[#18181B]/10 text-[#111827] dark:border-[#FAFAFA]/30 dark:bg-[#FAFAFA]/10 dark:text-[#FAFAFA]'
                      : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#9CA3AF] dark:text-[#52525B]'
                }`}
              >
                {done ? <Check size={18} strokeWidth={2} /> : active ? <span className="h-3 w-3 animate-pulse rounded-full bg-current" /> : <span className="h-2 w-2 rounded-full bg-current" />}
              </span>
              <div>
                <p className={`text-lg font-medium transition-colors duration-300 ${active || done ? 'text-[#111827] dark:text-[#FAFAFA]' : 'text-[#4B5563] dark:text-[#A1A1AA]'}`}>
                  {s.label}
                </p>
                <p className="mt-0.5 text-sm text-[#4B5563] dark:text-[#A1A1AA]">{s.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}

function ErrorView({ message, previews, onReset }: { message: string; previews: string[]; onReset: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-8 shadow-sm sm:p-10 transition-colors duration-300">
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FCA5A5] dark:border-[#7F1D1D] bg-[#FEF2F2] dark:bg-[#450A0A] text-[#991B1B] dark:text-[#F87171]">
          <AlertTriangle size={20} strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">Não foi possível concluir a auditoria</h2>
          <p className="mt-2 text-base text-[#4B5563] dark:text-[#A1A1AA]">{message}</p>
        </div>
      </div>
      {previews.length > 0 && <div className="mt-6"><PreviewStrip previews={previews} /></div>}
      <button type="button" onClick={onReset} className="mt-8 inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] px-5 py-3 text-sm font-medium text-[#111827] dark:text-[#FAFAFA] transition hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]">
        <RotateCcw size={16} strokeWidth={1.75} /> Nova análise
      </button>
    </motion.div>
  );
}

function ResultView({ diagnostic, previews, onReset }: { diagnostic: Diagnostic; previews: string[]; onReset: () => void }) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = useCallback(() => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `
      Veredito de alinhamento: ${Math.round(diagnostic.alignmentScore)} de 100. 
      ${diagnostic.beforeAfterComparison.current.vibe}.
      
      Pontos fortes: ${diagnostic.strengths.join('. ')}.
      
      O que está sabotando: ${diagnostic.sabotagers.map(s => `Problema: ${s.problem}. Impacto: ${s.impact}. Correção: ${s.fix}`).join('. ')}.
      
      Checklist de ação: ${diagnostic.actionChecklist.join('. ')}.
    `.replace(/\n/g, ' ');

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'pt-BR';
    utterance.rate = 1.1;
    
    const voices = window.speechSynthesis.getVoices();
    const ptVoice = voices.find(v => v.lang.includes('pt-BR') && v.name.includes('Google')) || voices.find(v => v.lang.includes('pt-BR'));
    if (ptVoice) utterance.voice = ptVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [diagnostic, isSpeaking]);

  const handleCancel = () => {
    window.speechSynthesis.cancel();
    onReset();
  };

  const modeLabel = diagnostic.mode === 'profile' ? 'Auditoria de perfil completo' : diagnostic.photoTarget === 'avatar' ? 'Auditoria de foto · Avatar' : 'Auditoria de foto · Feed';

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      {/* Veredito */}
      <motion.section variants={itemVariants} className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-8 shadow-sm sm:p-10 print:break-inside-avoid print:border-[#ccc] print:shadow-none transition-colors duration-300">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">{modeLabel}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA] md:text-4xl">Veredito de alinhamento</h2>
            <p className="mt-3 text-base text-[#4B5563] dark:text-[#A1A1AA]">Quão alinhado o estado atual está com o objetivo declarado.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <button
              onClick={handleSpeak}
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium transition ${
                isSpeaking 
                  ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] dark:border-[#F87171] dark:bg-[#450A0A] dark:text-[#F87171]' 
                  : 'border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA] hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]'
              }`}
            >
              {isSpeaking ? <Square size={16} strokeWidth={2} fill="currentColor" /> : <Volume2 size={16} strokeWidth={2} />}
              {isSpeaking ? 'Parar Áudio' : 'Ouvir Diagnóstico'}
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] px-5 py-3 text-sm font-medium text-[#111827] dark:text-[#FAFAFA] transition hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]"
            >
              <Printer size={16} strokeWidth={1.75} /> PDF
            </button>
            <button 
              type="button" 
              onClick={handleCancel} 
              className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] px-5 py-3 text-sm font-medium text-[#111827] dark:text-[#FAFAFA] transition hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]"
            >
              <RotateCcw size={16} strokeWidth={1.75} /> Nova análise
            </button>
          </div>
        </div>

        <div className="mt-8 flex items-end gap-8">
          <p className="text-6xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
            {Math.round(diagnostic.alignmentScore)}
            <span className="ml-2 text-xl font-normal text-[#4B5563] dark:text-[#A1A1AA]">/100</span>
          </p>
          <div className="flex-1 pb-3">
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
              <div className="h-full rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" style={{ width: `${Math.max(0, Math.min(100, diagnostic.alignmentScore))}%` }} />
            </div>
          </div>
        </div>

        {previews.length > 0 && <div className="mt-8"><PreviewStrip previews={previews} /></div>}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">O que transmite hoje</p>
            <ul className="mt-4 space-y-3">
              {diagnostic.currentTransmits.map((item, i) => (
                <li key={i} className="flex gap-3 text-base text-[#111827] dark:text-[#FAFAFA]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B5563] dark:bg-[#A1A1AA]" />{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#18181B]/15 dark:border-[#FAFAFA]/15 bg-[#F4F4F5] dark:bg-[#18181B] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#111827] dark:text-[#FAFAFA]">O que você quer transmitir</p>
            <ul className="mt-4 space-y-3">
              {diagnostic.desiredTransmits.map((item, i) => (
                <li key={i} className="flex gap-3 text-base text-[#111827] dark:text-[#FAFAFA]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" />{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Estética Atual e Ambiente */}
      <SectionCard
        title="Estética Atual e Ambiente"
        subtitle="A leitura que a IA fez da sua imagem atual antes de sugerir as mudanças."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
            <div className="flex items-center gap-2 text-[#111827] dark:text-[#FAFAFA]">
              <Shirt size={18} strokeWidth={1.75} />
              <p className="text-xs font-semibold uppercase tracking-widest">Estilo Identificado</p>
            </div>
            <p className="mt-3 text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
              {diagnostic.aestheticAnalysis.styleName || 'Não identificado'}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
            <div className="flex items-center gap-2 text-[#111827] dark:text-[#FAFAFA]">
              <Aperture size={18} strokeWidth={1.75} />
              <p className="text-xs font-semibold uppercase tracking-widest">Qualidade do Fundo</p>
            </div>
            <p className="mt-3 text-base text-[#111827] dark:text-[#FAFAFA]">
              {diagnostic.aestheticAnalysis.backgroundQuality || 'Não avaliado'}
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#111827] dark:text-[#FAFAFA]">Resumo da Vibe Atual</p>
          <p className="mt-3 text-base text-[#4B5563] dark:text-[#A1A1AA]">
            {diagnostic.aestheticAnalysis.vibeSummary || 'Não avaliado'}
          </p>
        </div>
      </SectionCard>

      {/* Antes e Depois */}
      <SectionCard
        title="Antes e Depois (Visão Geral)"
        subtitle="Como o seu perfil/foto é percebido hoje versus como ele será percebido após as mudanças."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">Estado Atual</p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">{diagnostic.beforeAfterComparison.current.vibe || '—'}</p>
            <p className="mt-2 text-base text-[#4B5563] dark:text-[#A1A1AA]">{diagnostic.beforeAfterComparison.current.contentSummary || '—'}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {diagnostic.beforeAfterComparison.current.dominantColors.map((hex, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] px-2.5 py-1.5">
                  <span className="h-3.5 w-3.5 rounded-full border border-[#D4D4D8] dark:border-[#3F3F46]" style={{ backgroundColor: hex }} />
                  <span className="font-mono text-[11px] font-medium uppercase text-[#4B5563] dark:text-[#A1A1AA]">{hex.replace('#', '')}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#14532D]/20 dark:border-[#22C55E]/20 bg-[#F0FDF4] dark:bg-[#052E16] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D] dark:text-[#4ADE80]">Estado Desejado</p>
            <p className="mt-3 text-lg font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">{diagnostic.beforeAfterComparison.desired.vibe || '—'}</p>
            <p className="mt-2 text-base text-[#4B5563] dark:text-[#A1A1AA]">{diagnostic.beforeAfterComparison.desired.contentSummary || '—'}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {diagnostic.beforeAfterComparison.desired.dominantColors.map((hex, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-[#14532D]/20 dark:border-[#22C55E]/20 bg-white dark:bg-[#121215] px-2.5 py-1.5">
                  <span className="h-3.5 w-3.5 rounded-full border border-[#D4D4D8] dark:border-[#3F3F46]" style={{ backgroundColor: hex }} />
                  <span className="font-mono text-[11px] font-medium uppercase text-[#4B5563] dark:text-[#A1A1AA]">{hex.replace('#', '')}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Cromático */}
      <SectionCard title="Comparativo cromático" subtitle="Clique em qualquer amostra para copiar o HEX.">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">Cores atuais (Canvas)</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {diagnostic.currentColors.map((hex, i) => <CopyableSwatch key={`${hex}-${i}`} hex={hex} />)}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#111827] dark:text-[#FAFAFA]">Recomendadas pela IA</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {diagnostic.recommendedColors.map((hex, i) => <CopyableSwatch key={`${hex}-${i}`} hex={hex} />)}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricReadout label="Brilho" value={`${diagnostic.metrics.brightness.toFixed(1)}%`} />
          <MetricReadout label="Saturação" value={`${diagnostic.metrics.saturation.toFixed(1)}%`} />
          <MetricReadout label="Contraste" value={`${diagnostic.metrics.contrast.toFixed(1)}/100`} />
          <MetricReadout label="Temperatura" value={diagnostic.metrics.temperature} />
        </div>

        {diagnostic.colorInstructions && (
          <div className="mt-6 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#111827] dark:text-[#FAFAFA]">Onde usar cada cor</p>
            <p className="mt-2 text-base text-[#111827] dark:text-[#FAFAFA] leading-relaxed">{diagnostic.colorInstructions}</p>
          </div>
        )}
      </SectionCard>

      {/* Pontos fortes */}
      <SectionCard title="Pontos fortes reais" subtitle="O que já funciona e deve ser preservado.">
        {diagnostic.strengths.length > 0 ? (
          <ul className="space-y-4">
            {diagnostic.strengths.map((s, i) => (
              <li key={i} className="flex gap-3 text-base text-[#111827] dark:text-[#FAFAFA]"><CheckCircle2 size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#14532D] dark:text-[#4ADE80]" />{s}</li>
            ))}
          </ul>
        ) : <p className="text-base text-[#4B5563] dark:text-[#A1A1AA]">Nenhum ponto forte relevante identificado.</p>}
      </SectionCard>

      {/* Sabotadores */}
      <SectionCard title="Sabotadores visuais" subtitle="Problema observável, impacto psicológico e correção prática.">
        {diagnostic.sabotagers.length > 0 ? (
          <div className="space-y-4">
            {diagnostic.sabotagers.map((s, i) => (
              <article key={i} className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6 print:break-inside-avoid">
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#991B1B] dark:text-[#F87171]">Problema identificado</p>
                    <p className="mt-1.5 text-base font-medium text-[#111827] dark:text-[#FAFAFA]">{s.problem}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E] dark:text-[#FCD34D]">O que isso transmite</p>
                    <p className="mt-1.5 text-base text-[#111827] dark:text-[#FAFAFA]">{s.impact}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D] dark:text-[#4ADE80]">Como corrigir na prática</p>
                    <p className="mt-1.5 text-base text-[#111827] dark:text-[#FAFAFA]">{s.fix}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="text-base text-[#4B5563] dark:text-[#A1A1AA]">Nenhum sabotador visual identificado.</p>}
      </SectionCard>

      {/* Guia de composição + fotos manter/arquivar */}
      <SectionCard title="Composição, fundo e iluminação" subtitle="Instruções para o próximo registro.">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Fundo / Ambiente', value: diagnostic.compositionGuide.background },
            { label: 'Direção da luz', value: diagnostic.compositionGuide.lighting },
            { label: 'Enquadramento e pose', value: diagnostic.compositionGuide.framing },
          ].map((block) => (
            <div key={block.label} className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">{block.label}</p>
              <p className="mt-2 text-base text-[#111827] dark:text-[#FAFAFA] leading-relaxed">{block.value || '—'}</p>
            </div>
          ))}
        </div>

        {diagnostic.mode === 'profile' && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#14532D]/20 dark:border-[#22C55E]/20 bg-[#F0FDF4] dark:bg-[#052E16] p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D] dark:text-[#4ADE80]">Fotos para manter</p>
              <ul className="mt-4 space-y-3">
                {diagnostic.photoToKeep.length > 0 ? (
                  diagnostic.photoToKeep.map((p, i) => <li key={i} className="text-base text-[#111827] dark:text-[#FAFAFA]">· {p}</li>)
                ) : (
                  <li className="text-base text-[#4B5563] dark:text-[#A1A1AA]">Nenhuma foto atual atende ao objetivo.</li>
                )}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#991B1B]/20 dark:border-[#F87171]/20 bg-[#FEF2F2] dark:bg-[#450A0A] p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#991B1B] dark:text-[#F87171]">Fotos para arquivar</p>
              <ul className="mt-4 space-y-3">
                {diagnostic.photosToArchive.length > 0 ? (
                  diagnostic.photosToArchive.map((p, i) => <li key={i} className="text-base text-[#111827] dark:text-[#FAFAFA]">· {p}</li>)
                ) : (
                  <li className="text-base text-[#4B5563] dark:text-[#A1A1AA]">Nenhuma foto precisa ser arquivada.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </SectionCard>

      {/* Checklist */}
      <SectionCard title="Checklist de ação imediata" subtitle="Passos concretos para executar agora.">
        {diagnostic.actionChecklist.length > 0 ? (
          <ol className="space-y-4">
            {diagnostic.actionChecklist.map((step, i) => (
              <li key={i} className="flex gap-4 text-base text-[#111827] dark:text-[#FAFAFA]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] text-sm font-semibold text-[#111827] dark:text-[#FAFAFA]">{i + 1}</span>
                <span className="pt-1.5">{step}</span>
              </li>
            ))}
          </ol>
        ) : <p className="text-base text-[#4B5563] dark:text-[#A1A1AA]">Nenhuma ação imediata sugerida.</p>}
      </SectionCard>
    </motion.div>
  );
}

export function DiagnosticPanel({ diagnostic, loadingStage, error, previews, onReset }: DiagnosticPanelProps) {
  if (error) return <ErrorView message={error} previews={previews} onReset={onReset} />;
  if (diagnostic) return <ResultView diagnostic={diagnostic} previews={previews} onReset={onReset} />;
  if (loadingStage) return <LoadingView stage={loadingStage} />;
  return null;
}