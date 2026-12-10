import { useEffect } from 'react';
import { FileLock2, Link2, Unlock } from 'lucide-react';
import type { CaseData, KeyLink } from '../types/case';
import { KEY_LINK_HEADLINE } from '../lib/caseLogic';
import { sfx } from '../lib/sound';
import { Sparks } from './Sparks';

interface LinkDiscoveryModalProps {
  caseData: CaseData;
  keyLink: KeyLink;
  foundCount: number;
  onClose: () => void;
  onOpenDoc: (docId: string) => void;
}

const KIND_STYLE: Record<KeyLink['kind'], string> = {
  모순: 'text-rose-300 border-rose-400/60 bg-rose-500/15',
  연결: 'text-emerald-300 border-emerald-400/60 bg-emerald-500/15',
  한계: 'text-violet-300 border-violet-400/60 bg-violet-500/15',
};

export function LinkDiscoveryModal({ caseData, keyLink, foundCount, onClose, onOpenDoc }: LinkDiscoveryModalProps) {
  const unlockedDoc = keyLink.unlocksDocId
    ? caseData.documents.find((d) => d.id === keyLink.unlocksDocId)
    : undefined;

  useEffect(() => {
    sfx.discover();
    if (unlockedDoc) window.setTimeout(() => sfx.unlock(), 500);
  }, [unlockedDoc]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="rd-pop relative w-full max-w-lg overflow-visible rounded-2xl border border-[#C8A253]/60 bg-[#131B2E] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Sparks />
        <div className="flex items-center justify-between gap-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${KIND_STYLE[keyLink.kind]}`}>
            <Link2 className="h-3.5 w-3.5" />
            {KEY_LINK_HEADLINE[keyLink.kind]}
          </span>
          <span className="font-mono-code text-xs text-[#C8A253]">
            핵심 연결 {foundCount} / {caseData.keyLinks.length}
          </span>
        </div>
        <h3 className="font-serif-kr mt-4 text-xl font-bold text-[#FAF5EA]">{keyLink.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#D6CFC0]">{keyLink.revealText}</p>

        {unlockedDoc && (
          <div className="rd-fade-up mt-5 flex items-start gap-3 rounded-xl border border-[#C8A253]/50 bg-[#C8A253]/10 p-4" style={{ animationDelay: '0.35s' }}>
            <Unlock className="mt-0.5 h-5 w-5 shrink-0 text-[#DFB968]" />
            <div>
              <p className="text-sm font-bold text-[#F5E6C4]">새 수사 자료가 열렸습니다!</p>
              <p className="mt-0.5 text-xs text-[#C9C1AF]">
                자료 {unlockedDoc.docNumber}. {unlockedDoc.title}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#2C3A57] bg-[#1A243B] px-4 py-2.5 text-xs font-semibold text-[#D6CEBE] hover:bg-[#222F4D]"
          >
            계속 수사하기
          </button>
          {unlockedDoc && (
            <button
              type="button"
              onClick={() => onOpenDoc(unlockedDoc.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8A253] px-4 py-2.5 text-xs font-bold text-[#0B111E] hover:bg-[#DFB968]"
            >
              <FileLock2 className="h-3.5 w-3.5" />
              새 자료 열람하기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
