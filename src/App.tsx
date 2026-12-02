import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LivePreview } from './components/LivePreview';
import { UploadPanel } from './components/UploadPanel';
import type { UploadSubmitPayload } from './components/UploadPanel';
import { DiagnosticPanel } from './components/DiagnosticPanel';
import type { LoadingStage } from './components/DiagnosticPanel';
import {
  AboutFooter,
  ExamplesSection,
  HowItWorksSection,
} from './components/MarketingSections';
import type { AnalyzePayload, Diagnostic } from './types/diagnostic';

// 👇 TROQUE AQUI PELO SEU LINK DO RENDER 👇
const API_URL = 'https://SEU-LINK-DO-RENDER.onrender.com';
// 👆 TROQUE AQUI PELO SEU LINK DO RENDER 👆

type AppState =
  | { status: 'idle' }
  | { status: 'loading'; stage: LoadingStage }
  | { status: 'error'; message: string }
  | { status: 'ready'; diagnostic: Diagnostic };

export default function App() {
  const [state, setState] = useState<AppState>({ status: 'idle' });
  const [previews, setPreviews] = useState<string[]>([]);
  const [isDark, setIsDark] = useState(false);
  const previewsRef = useRef<string[]>([]);

  useEffect(() => {
    const isDarkMode = localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDark(isDarkMode);
    if (isDarkMode) document.documentElement.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
      return next;
    });
  };

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleSubmit = useCallback(async (payload: UploadSubmitPayload) => {
    const urls = payload.files.map((f) => URL.createObjectURL(f));
    previewsRef.current = urls;
    setPreviews(urls);
    
    setState({ status: 'loading', stage: 'processing' });

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 800));
      setState({ status: 'loading', stage: 'metrics' });

      const requestBody: AnalyzePayload = {
        mode: payload.mode,
        ...(payload.mode === 'photo' ? { photoTarget: payload.photoTarget } : {}),
        objectiveChips: payload.objectiveChips,
        objectiveText: payload.objectiveText,
        images: payload.analysis.images.map((img) => img.base64),
        metrics: payload.analysis.metrics,
      };

      setState({ status: 'loading', stage: 'ai' });

      const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const contentType = response.headers.get('content-type') ?? '';
        const body = contentType.includes('application/json')
          ? ((await response.json().catch(() => null)) as { error?: string; detail?: string } | null)
          : null;

        if (response.status >= 500 && !body) {
          throw new Error('Servidor backend inacessível. Verifique se o servidor no Render está rodando.');
        }

        const baseMessage = body?.error ?? `Falha na análise (HTTP ${response.status}).`;
        throw new Error(body?.detail ? `${baseMessage} Detalhe: ${body.detail}` : baseMessage);
      }

      const data = (await response.json()) as { diagnostic: Diagnostic };
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      setState({ status: 'ready', diagnostic: data.diagnostic });
    } catch (err) {
      setState({
        status: 'error',
        message: err instanceof Error ? err.message : 'Erro inesperado.',
      });
    }
  }, []);

  const handleReset = useCallback(() => {
    previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewsRef.current = [];
    setPreviews([]);
    setState({ status: 'idle' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isWorking = state.status === 'loading' || state.status === 'ready';

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#09090B] transition-colors duration-300">
      <Navbar isDark={isDark} toggleTheme={toggleTheme} />

      <main id="top" className="mx-auto max-w-[1440px] px-6 pb-24 pt-16 md:pt-24 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-gradient-to-b from-zinc-200/50 to-transparent dark:from-zinc-800/30 pointer-events-none blur-3xl -z-10" />

        {!isWorking && state.status !== 'error' && (
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-12 items-start">
            <section className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] px-4 py-1.5 text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA] shadow-sm">
                Diagnóstico visual sem retenção de imagem
                <ArrowRight size={14} strokeWidth={1.75} />
              </p>
              <h1 className="mt-8 text-4xl font-semibold leading-[1.1] tracking-tight text-[#111827] dark:text-[#FAFAFA] md:text-6xl">
                Descubra o que o seu perfil realmente transmite antes de postar.
              </h1>
              <p className="mt-6 max-w-2xl text-xl leading-relaxed text-[#4B5563] dark:text-[#A1A1AA]">
                Envie um print do seu Instagram ou uma foto individual. Nosso motor analisa luz, paleta de cores e composição para entregar um diagnóstico sincero — sem elogios genéricos e sem salvar suas imagens.
              </p>

              <div className="mt-10">
                <UploadPanel onSubmit={handleSubmit} disabled={false} />
              </div>
            </section>

            <LivePreview />
          </div>
        )}

        {(isWorking || state.status === 'error') && (
          <div className="mx-auto max-w-4xl pt-8">
            <DiagnosticPanel
              diagnostic={state.status === 'ready' ? state.diagnostic : null}
              loadingStage={state.status === 'loading' ? state.stage : null}
              error={state.status === 'error' ? state.message : null}
              previews={previews}
              onReset={handleReset}
            />
          </div>
        )}
      </main>

      <ExamplesSection />
      <HowItWorksSection />
      <AboutFooter />
    </div>
  );
}