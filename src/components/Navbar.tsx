import { ShieldCheck, Moon, Sun } from 'lucide-react';
import { Logo } from './Logo';

const NAV_LINKS = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#exemplos-reais', label: 'Exemplos reais' },
  { href: '#sobre', label: 'Privacidade' },
] as const;

interface NavbarProps {
  isDark: boolean;
  toggleTheme: () => void;
}

export function Navbar({ isDark, toggleTheme }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] dark:border-[#27272A] bg-[#FAFAFA]/80 dark:bg-[#09090B]/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-4">
        <a href="#top" className="flex items-center gap-3 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] text-[#111827] dark:text-[#FAFAFA] shadow-sm transition-transform group-hover:scale-105">
            <Logo size={22} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-[#111827] dark:text-[#FAFAFA]">
              Mirante
            </span>
            <span className="text-xs font-medium text-[#4B5563] dark:text-[#A1A1AA]">Estúdio de Análise Visual</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#4B5563] dark:text-[#A1A1AA] transition hover:text-[#111827] dark:hover:text-[#FAFAFA]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] px-3 py-1.5 text-xs font-medium text-[#4B5563] dark:text-[#A1A1AA] md:inline-flex">
            <ShieldCheck size={14} strokeWidth={1.75} className="text-[#14532D] dark:text-[#22C55E]" />
            Zero-Retention
          </div>
          
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#121215] text-[#4B5563] dark:text-[#A1A1AA] transition hover:bg-[#F4F4F5] dark:hover:bg-[#18181B]"
            aria-label="Alternar tema"
          >
            {isDark ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}
          </button>
        </div>
      </div>
    </header>
  );
}