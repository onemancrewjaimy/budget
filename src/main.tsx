import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Logo } from './components/Logo';
import { isFirebaseConfigured } from './lib/firebase';
import './index.css';

function ConfigMissing() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-card p-7">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-bold">Firebase is nog niet ingesteld</h1>
        <p className="mt-2 text-[15px] text-muted">
          Kopieer <code className="rounded bg-bg px-1.5 py-0.5">.env.example</code> naar{' '}
          <code className="rounded bg-bg px-1.5 py-0.5">.env</code>, vul de gegevens van je Firebase-project in en start de
          app opnieuw. Zie de README voor alle stappen.
        </p>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isFirebaseConfigured ? <App /> : <ConfigMissing />}</StrictMode>,
);
