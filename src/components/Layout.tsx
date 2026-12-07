import { NavLink, Outlet } from 'react-router-dom';
import { PEOPLE } from '../config';
import { useAuth } from '../hooks/useAuth';
import { useHousehold } from '../hooks/useHousehold';
import { IconBasket, IconCoins, IconHome, IconIncome, IconPlus, IconReceipt, IconSettings } from './Icons';
import { Logo } from './Logo';
import { useQuickAdd } from './QuickAdd';
import { AvatarPair, Button, cx, ErrorBanner } from './ui';

const NAV = [
  { to: '/', label: 'Overzicht', icon: IconHome, end: true },
  { to: '/inkomen', label: 'Inkomen', icon: IconIncome, end: false },
  { to: '/vaste-lasten', label: 'Vaste lasten', icon: IconReceipt, end: false },
  { to: '/sparen', label: 'Sparen', icon: IconCoins, end: false },
  { to: '/uitgaven', label: 'Uitgaven', icon: IconBasket, end: false },
];

function sideLinkClass({ isActive }: { isActive: boolean }) {
  return cx(
    'flex min-h-11 items-center gap-3 rounded-2xl px-4 text-[15px] font-medium transition-colors',
    isActive ? 'bg-white/[0.1] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]' : 'text-muted hover:bg-white/[0.05] hover:text-ink',
  );
}

function TabLink({ item }: { item: (typeof NAV)[number] }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      aria-label={item.label}
      title={item.label}
      className={({ isActive }) =>
        cx(
          'flex h-12 w-12 items-center justify-center rounded-full transition-colors',
          isActive ? 'bg-white/[0.12] text-primary' : 'text-muted hover:text-ink',
        )
      }
    >
      <Icon className="h-[22px] w-[22px]" />
    </NavLink>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const { error, me } = useHousehold();
  const { openQuickAdd } = useQuickAdd();

  return (
    <div className="min-h-dvh text-ink">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-black/20 px-5 py-8 backdrop-blur-xl md:flex">
        <NavLink to="/" className="px-2">
          <Logo />
        </NavLink>
        <nav className="mt-10 flex flex-col gap-1" aria-label="Hoofdmenu">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={sideLinkClass}>
              <Icon /> {label}
            </NavLink>
          ))}
        </nav>
        <Button className="mt-6" onClick={openQuickAdd}>
          <IconPlus /> Uitgave toevoegen
        </Button>
        <div className="mt-auto space-y-4">
          <NavLink to="/instellingen" className={sideLinkClass}>
            <IconSettings /> Instellingen
          </NavLink>
          <div className="flex items-center gap-3 px-2">
            <AvatarPair />
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{PEOPLE[me].name}</p>
              <p className="truncate text-muted">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Kopbalk (mobiel) */}
      <header className="sticky top-0 z-30 bg-bg/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl md:hidden">
        <div className="flex h-[72px] items-center justify-between px-5">
          <NavLink to="/" aria-label="Naar overzicht">
            <Logo />
          </NavLink>
          <NavLink
            to="/instellingen"
            aria-label="Instellingen"
            className={({ isActive }) =>
              cx(
                'glass inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors',
                isActive ? 'text-primary' : 'text-muted hover:text-ink',
              )
            }
          >
            <IconSettings />
          </NavLink>
        </div>
      </header>

      <div className="md:pl-64">
        <main className="mx-auto w-full max-w-5xl px-4 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-3 md:px-10 md:pb-16 md:pt-10">
          {error ? (
            <div className="mb-6">
              <ErrorBanner error={error} />
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>

      {/* Zwevende tabbalk (mobiel) */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <nav aria-label="Hoofdmenu" className="glass flex h-[64px] flex-1 items-center justify-around rounded-full bg-[#1a1b1e]/80 px-2">
            {NAV.map((item) => (
              <TabLink key={item.to} item={item} />
            ))}
          </nav>
          <button
            type="button"
            onClick={openQuickAdd}
            aria-label="Uitgave toevoegen"
            className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_10px_28px_rgb(242_97_29/0.45)] transition active:scale-95 hover:bg-primary-dark"
          >
            <IconPlus className="h-7 w-7" />
          </button>
        </div>
      </div>
    </div>
  );
}
