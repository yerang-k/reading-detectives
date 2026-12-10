import { useState } from 'react';
import { BookImage, Maximize2, X } from 'lucide-react';

const EXTS = ['png', 'jpg', 'jpeg', 'webp'];

/**
 * comics/<사건키>.png (또는 .jpg/.webp) 파일이 있으면 해설 만화를 보여 줍니다.
 * 파일이 없으면 아무것도 그리지 않습니다.
 */
export function ComicViewer({ fileKey, title }: { fileKey: string; title: string }) {
  const [extIdx, setExtIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(false);
  if (extIdx >= EXTS.length) return null;
  const src = `comics/${fileKey}.${EXTS[extIdx]}`;

  return (
    <section className={`rounded-2xl border border-[#C8A253]/45 bg-[#131B2E] p-5 ${loaded ? '' : 'hidden'}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookImage className="h-5 w-5 text-[#DFB968]" />
          <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">사건 해설 만화</h3>
        </div>
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C3A57] bg-[#1A243B] px-3 py-1.5 text-xs font-semibold text-[#D6CEBE] hover:bg-[#222F4D]"
        >
          <Maximize2 className="h-3.5 w-3.5" /> 크게 보기
        </button>
      </div>
      <button type="button" onClick={() => setZoom(true)} className="mt-4 block w-full overflow-hidden rounded-xl border border-[#2A3754]">
        <img
          src={src}
          alt={`${title} 해설 만화`}
          className="mx-auto block max-h-[720px] w-auto max-w-full"
          onLoad={() => setLoaded(true)}
          onError={() => setExtIdx((i) => i + 1)}
        />
      </button>
      {zoom && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setZoom(false)}>
          <img src={src} alt={`${title} 해설 만화`} className="max-h-full max-w-full object-contain" />
          <button type="button" onClick={() => setZoom(false)} className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="닫기">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
