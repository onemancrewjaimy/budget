import { NavLink, Outlet } from 'react-router-dom';
import { PEOPLE } from '../config';
import { useAuth } from '../hooks/useAuth';
import { useHousehold } from '../hooks/useHousehold';
import { IconBasket, IconCoins, IconHome, IconPlus, IconReceipt, IconSettings } from './Icons';
import { Logo } from './Logo';
import { useQuickAdd } from './QuickAdd';
import { AvatarPair, Button, cx, ErrorBanner } from './ui';

const NAV = [
  { to: '/', label: 'Overzicht', icon: IconHome, end: true },
  { to: '/vaste-lasten', label: 'Vaste lasten', icon: IconReceipt, end: false },
  { to: '/sparen', label: 'Sparen', icon: IconCoins, end: false },
  { to: '/uitgaven', label: 'Uitgaven', icon: IconBasket, end: false },
];

function sideLinkClass({ isActive }: { isActive: boolean }) {
  return cx(
    'flex min-h-11 items-center gap-3 rounded-2xl px-4 text-[15px] font-medium transition-colors',
    isActive ? 'bg-primary text-white' : 'text-muted hover:bg-card hover:text-ink',
  );
}

function TabLink({ item }: { item: (typeof NAV)[number] }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cx(
          'flex min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
          isActive ? 'text-primary' : 'text-muted',
        )
      }
    >
      <Icon className="h-6 w-6" />
      <span className="whitespace-nowrap">{item.label}</span>
    </NavLink>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const { error, me } = useHousehold();
  const { openQuickAdd } = useQuickAdd();

  return (
    <div className="min-h-dvh bg-bg text-ink">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line px-5 py-8 md:flex">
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
      <header className="sticky top-0 z-30 border-b border-line/60 bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur md:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <NavLink to="/" aria-label="Naar overzicht">
            <Logo />
          </NavLink>
          <div className="flex items-center gap-1">
            <AvatarPair size="sm" />
            <NavLink
              to="/instellingen"
              aria-label="Instellingen"
              className={({ isActive }) =>
                cx(
                  'ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors',
                  isActive ? 'bg-primary text-white' : 'text-muted hover:bg-line/50',
                )
              }
            >
              <IconSettings />
            </NavLink>
          </div>
        </div>
      </header>

      <div className="md:pl-64">
        <main className="mx-auto w-full max-w-5xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-5 md:px-10 md:pb-16 md:pt-10">
          {error ? (
            <div className="mb-6">
              <ErrorBanner error={error} />
            </div>
          ) : null}
          <Outlet />
        </main>
      </div>

      {/* Tabbalk (mobiel) */}
      <nav
        aria-label="Hoofdmenu"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          <TabLink item={NAV[0]} />
          <TabLink item={NAV[1]} />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={openQuickAdd}
              aria-label="Uitgave toevoegen"
              className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white ring-4 ring-bg transition active:scale-95 hover:bg-primary-dark"
            >
              <IconPlus className="h-7 w-7" />
            </button>
          </div>
          <TabLink item={NAV[2]} />
          <TabLink item={NAV[3]} />
        </div>
      </nav>
    </div>
  );
}
