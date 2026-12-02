import { CircleCheck, CircleAlert, Sparkles } from 'lucide-react';

const PREVIEW_IMAGE =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=80&auto=format&fit=crop';

export function LivePreview() {
  return (
    <aside className="lg:col-span-5">
      <div className="overflow-hidden rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] dark:border-[#27272A] px-6 py-4">
          <span className="text-sm font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
            Exemplo real de auditoria
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] dark:bg-[#18181B] px-3 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#A1A1AA]">
            <Sparkles size={12} strokeWidth={2} />
            Prévia
          </span>
        </div>

        <div className="relative">
          <img
            src={PREVIEW_IMAGE}
            alt="Exemplo de retrato com marcações de auditoria visual"
            className="h-[420px] w-full object-cover sm:h-[480px]"
            loading="lazy"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

          <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white/95 dark:bg-[#121215]/95 px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#FAFAFA] shadow-sm backdrop-blur-sm">
            <CircleCheck size={14} strokeWidth={2} className="text-[#14532D] dark:text-[#4ADE80]" />
            Enquadramento e Expressão: Positivo
          </div>

          <div className="absolute right-5 top-1/2 inline-flex max-w-[240px] items-start gap-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white/95 dark:bg-[#121215]/95 px-4 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#FAFAFA] shadow-sm backdrop-blur-sm">
            <CircleAlert size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-[#92400E] dark:text-[#FCD34D]" />
            Poluição de Fundo: objetos dispersos desviam o foco
          </div>

          <div className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white/95 dark:bg-[#121215]/95 px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#FAFAFA] shadow-sm backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#18181B] dark:bg-[#FAFAFA]" />
            Sugestão de Paleta: tons neutros e luz lateral suave
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] dark:divide-[#27272A] border-t border-[#E4E4E7] dark:border-[#27272A]">
          <div className="px-5 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
              Alinhamento
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
              72<span className="text-sm font-normal text-[#4B5563] dark:text-[#A1A1AA]">/100</span>
            </p>
          </div>
          <div className="px-5 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
              Sabotadores
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
              2
            </p>
          </div>
          <div className="px-5 py-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#4B5563] dark:text-[#A1A1AA]">
              Ações práticas
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
              5
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 px-2 text-sm text-[#4B5563] dark:text-[#A1A1AA]">
        Ilustração conceitual do painel de diagnóstico. As imagens enviadas por você
        nunca são armazenadas — apenas lidas em memória durante a sessão.
      </p>
    </aside>
  );
}