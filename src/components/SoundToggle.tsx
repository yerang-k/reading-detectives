import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSoundOn, setSoundOn, subscribeSound } from '../lib/sound';

export function useSoundOn() {
  const [on, setOn] = useState(isSoundOn());
  useEffect(() => subscribeSound(setOn), []);
  return on;
}

export function SoundToggle() {
  const on = useSoundOn();
  return (
    <button
      type="button"
      onClick={() => setSoundOn(!on)}
      title={on ? '효과음 끄기' : '효과음 켜기'}
      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
        on
          ? 'border-[#C8A253]/60 bg-[#C8A253]/15 text-[#DFB968]'
          : 'border-[#29354F] bg-[#141D31] text-[#9AA6BE] hover:text-[#F2ECE0]'
      }`}
    >
      {on ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      <span className="hidden lg:inline">효과음</span>
    </button>
  );
}
