import { useEffect, useState } from 'react';
import { CalculatorsView } from './components/CalculatorsView';
import { EducationalContentView } from './components/EducationalContentView';
import { EpidemiologyPanel } from './components/EpidemiologyPanel';
import { Footer } from './components/Footer';
import { TopBar } from './components/TopBar';
import { UbsLocatorView } from './components/UbsLocatorView';
import type { AppTab } from './types/health';

const VALID_TABS: AppTab[] = ['painel', 'calculadoras', 'onde-medir', 'conteudo'];

function getTabFromHash(): AppTab {
  if (typeof window === 'undefined') return 'painel';
  const raw = window.location.hash.replace('#', '') as AppTab;
  return VALID_TABS.includes(raw) ? raw : 'painel';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => getTabFromHash());

  useEffect(() => {
    const onHashChange = () => setActiveTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <TopBar activeTab={activeTab} onNavigate={handleNavigate} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'painel' && <EpidemiologyPanel />}
        {activeTab === 'calculadoras' && <CalculatorsView />}
        {activeTab === 'onde-medir' && <UbsLocatorView />}
        {activeTab === 'conteudo' && <EducationalContentView />}
      </main>

      <Footer />
    </div>
  );
}
