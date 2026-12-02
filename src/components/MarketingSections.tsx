import {
  Blocks,
  Eye,
  ImagePlus,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Logo } from './Logo';

/* ---------------------------------- Casos --------------------------------- */

const EXAMPLES = [
  {
    title: 'Caso 1 · Foto de Perfil (Avatar)',
    description:
      'Trocar um fundo bagunçado por uma parede neutra com luz de janela eleva a percepção de profissionalismo e confiança. A leitura mostra o enquadramento e a expressão já favoráveis — o problema está no entorno.',
    image:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80&auto=format&fit=crop',
    tag: 'Antes → Depois',
  },
  {
    title: 'Caso 2 · Coerência de Feed (Paleta e Luz)',
    description:
      'Alinhar contraste e temperatura de cor transforma um grid desconexo em um perfil calmo e coeso. A paleta recomendada reconcilia os tons quentes do feed com um fundo neutro consistente.',
    image:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&q=80&auto=format&fit=crop',
    tag: 'Grid completo',
  },
  {
    title: 'Caso 3 · Pré-Post (Sinceridade Técnica)',
    description:
      'Uma crítica construtiva aponta excesso de ruído visual no fundo e no enquadramento. A correção é objetiva: fechar o corte, aproximar a fonte de luz e reduzir a saturação do ambiente para destacar o rosto.',
    image:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&q=80&auto=format&fit=crop',
    tag: 'Pré-post',
  },
] as const;

export function ExamplesSection() {
  return (
    <section
      id="exemplos-reais"
      className="border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-24 md:py-32">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
            Exemplos reais de diagnóstico
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA] md:text-5xl">
            O que o Mirante entrega, na prática.
          </h2>
          <p className="mt-6 text-xl text-[#4B5563] dark:text-[#A1A1AA]">
            Três leituras reais, sem elogios vazios. Cada card combina o que já
            funciona com sabotadores visuais e instruções objetivas de correção.
          </p>
        </header>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {EXAMPLES.map((example) => (
            <article
              key={example.title}
              className="overflow-hidden rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] shadow-sm transition-colors duration-300"
            >
              <div className="relative">
                <img
                  src={example.image}
                  alt={example.title}
                  className="h-64 w-full object-cover"
                  loading="lazy"
                />
                <span className="absolute left-5 top-5 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white/95 dark:bg-[#121215]/95 px-3 py-1 text-xs font-semibold text-[#111827] dark:text-[#FAFAFA] backdrop-blur-sm">
                  {example.tag}
                </span>
              </div>
              <div className="p-8">
                <h3 className="text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
                  {example.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#A1A1AA]">
                  {example.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Como funciona ----------------------------- */

const STEPS = [
  {
    icon: Eye,
    title: '1 · Leitura Matemática Local',
    body:
      'O próprio navegador mede brilho, contraste, saturação e extrai os códigos HEX predominantes via Canvas API. Nenhum byte sai do seu dispositivo nesta etapa.',
  },
  {
    icon: Sparkles,
    title: '2 · Crítica Estética Direta',
    body:
      'A inteligência artificial cruza os dados de luz e cor com o seu objetivo e aponta o que funciona, o que sabota e o que postar no lugar.',
  },
  {
    icon: ShieldCheck,
    title: '3 · Privacidade Absoluta',
    body:
      'Sem login, sem banco de imagens e sem storage. O arquivo é descartado da memória RAM imediatamente após o processamento.',
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="como-funciona"
      className="border-t border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-24 md:py-32">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
            Como funciona
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA] md:text-5xl">
            Três etapas, nenhuma coleta de dados.
          </h2>
        </header>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#121215] p-10 shadow-sm transition-colors duration-300"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA]">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
                  {step.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#4B5563] dark:text-[#A1A1AA]">
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Sobre --------------------------------- */

const TRUST_SIGNALS = [
  { icon: Blocks, label: 'Sem cadastro' },
  { icon: ImagePlus, label: 'Sem armazenamento' },
  { icon: Layers, label: 'Diagnóstico em português' },
] as const;

export function AboutFooter() {
  return (
    <section id="sobre" className="border-t border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] transition-colors duration-300">
      <div className="mx-auto max-w-[1440px] px-6 py-24 md:py-32">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
              Sobre o Mirante
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA] md:text-5xl">
              Consultoria visual sincera, sem filtros irreais e sem armazenamento.
            </h2>
            <p className="mt-8 text-xl leading-relaxed text-[#4B5563] dark:text-[#A1A1AA]">
              O Mirante nasceu de uma constatação simples: a maioria dos
              conselhos de imagem é genérica demais para ser útil. Ferramentas
              de "análise de perfil" costumam elogiar tudo, sugerir filtros
              irreais e, no caminho, guardar suas fotos em servidores de
              terceiros.
            </p>
            <p className="mt-5 text-xl leading-relaxed text-[#4B5563] dark:text-[#A1A1AA]">
              Aqui a proposta é oposta: um diagnóstico direto, técnico e
              acionável sobre o que a sua imagem comunica hoje, o que ela
              precisa mudar para chegar ao objetivo declarado, e como fazer
              isso sem depender de retoques irreais. Tudo processado em
              memória, sem cadastro e sem retenção de arquivos.
            </p>
          </div>

          <aside className="md:col-span-5">
            <div className="rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] p-8 shadow-sm transition-colors duration-300">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
                Compromissos
              </p>
              <ul className="mt-6 space-y-4">
                {TRUST_SIGNALS.map((signal) => {
                  const Icon = signal.icon;
                  return (
                    <li
                      key={signal.label}
                      className="flex items-center gap-4 text-base font-medium text-[#111827] dark:text-[#FAFAFA]"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA] dark:bg-[#09090B] text-[#111827] dark:text-[#FAFAFA]">
                        <Icon size={18} strokeWidth={1.75} />
                      </span>
                      {signal.label}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-8 border-t border-[#E4E4E7] dark:border-[#27272A] pt-6 text-sm text-[#4B5563] dark:text-[#A1A1AA]">
                Nenhuma imagem é enviada para banco de dados, disco ou bucket.
                A política Zero-Retention é o eixo central do produto.
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-24 flex flex-col items-start justify-between gap-6 border-t border-[#E4E4E7] dark:border-[#27272A] pt-10 text-sm text-[#4B5563] dark:text-[#A1A1AA] md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] text-[#111827] dark:text-[#FAFAFA]">
              <Logo size={20} />
            </span>
            <span className="text-base font-semibold text-[#111827] dark:text-[#FAFAFA]">Mirante</span>
            <span className="text-sm">· Estúdio de Análise Visual</span>
          </div>
          <p className="text-sm font-medium">
            Processamento em memória · Zero-Retention · Sem cadastro
          </p>
        </footer>
      </div>
    </section>
  );
}