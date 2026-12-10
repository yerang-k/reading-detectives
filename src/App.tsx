import { useState } from 'react';
import { getCaseById } from './data/cases';
import { useInvestigation } from './hooks/useInvestigation';
import { OfficeHome } from './components/OfficeHome';
import { CaseList } from './components/CaseList';
import { CaseWorkspace } from './components/CaseWorkspace';
import { TeacherBoard } from './components/TeacherBoard';
import { BadgeToaster } from './components/Badges';

type RouteState =
  | { screen: 'office' }
  | { screen: 'archive' }
  | { screen: 'teacher' }
  | { screen: 'case'; caseId: string };

export default function App() {
  const [route, setRoute] = useState<RouteState>({ screen: 'office' });
  const inv = useInvestigation();

  const navigate = (next: RouteState) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setRoute(next);
  };
  const openCase = (caseId: string) => navigate({ screen: 'case', caseId });

  let screen: React.ReactNode;
  if (route.screen === 'office') {
    screen = (
      <OfficeHome
        progressMap={inv.progressMap}
        onOpenArchive={() => navigate({ screen: 'archive' })}
        onOpenTeacher={() => navigate({ screen: 'teacher' })}
        onSelectCase={openCase}
      />
    );
  } else if (route.screen === 'teacher') {
    screen = <TeacherBoard onBack={() => navigate({ screen: 'office' })} />;
  } else if (route.screen === 'case' && getCaseById(route.caseId)) {
    screen = (
      <CaseWorkspace
        key={route.caseId}
        caseData={getCaseById(route.caseId)!}
        inv={inv}
        onBackArchive={() => navigate({ screen: 'archive' })}
      />
    );
  } else {
    screen = (
      <CaseList
        progressMap={inv.progressMap}
        onBackOffice={() => navigate({ screen: 'office' })}
        onSelectCase={openCase}
      />
    );
  }

  return (
    <>
      {screen}
      <footer className="pointer-events-none fixed bottom-1 right-2 z-40 text-[10px] text-[#8A93A8]/70">
        v1.2.0 · © 2026 예랑샘 · THE READING DETECTIVES
      </footer>
      <BadgeToaster progressMap={inv.progressMap} />
    </>
  );
}
