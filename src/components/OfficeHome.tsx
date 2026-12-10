import { useState } from 'react';
import {
  Award,
  ArrowRight,
  BarChart3,
  IdCard,
  BookOpen,
  Clock,
  FileSearch,
  Fingerprint,
  FolderOpen,
  KeyRound,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { CASES } from '../data/cases';
import { DETECTIVE_RULES, SESSION_TIMELINE } from '../data/rules';
import type { StudentCaseProgress } from '../types/case';
import { computeEarnedBadges, computeRank, countSolved } from '../lib/badges';
import { loadProfile, saveProfile, type DetectiveProfile } from '../lib/profile';
import { BadgeShelf } from './Badges';

interface OfficeHomeProps {
  progressMap: Record<string, StudentCaseProgress>;
  onOpenArchive: () => void;
  onOpenTeacher: () => void;
  onSelectCase: (caseId: string) => void;
}

export function OfficeHome({ progressMap, onOpenArchive, onOpenTeacher, onSelectCase }: OfficeHomeProps) {
  const solvedCount = countSolved(progressMap);
  const earned = computeEarnedBadges(progressMap);
  const rank = computeRank(earned.length);
  const [profile, setProfile] = useState<DetectiveProfile>(loadProfile);
  const updateProfile = (patch: Partial<DetectiveProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
  };
  const activeCase =
    CASES.find((c) => progressMap[c.id]?.status === 'in_progress') ??
    CASES.find((c) => !progressMap[c.id] || progressMap[c.id].status === 'not_started') ??
    CASES[0];
  const activeStatus = progressMap[activeCase.id]?.status ?? 'not_started';

  return (
    <div className="min-h-screen bg-[#0B111E] text-[#E6E1D6]">
      {/* Subtle atmospheric top backdrop */}
      <div className="relative overflow-hidden border-b border-[#C8A253]/20 bg-gradient-to-b from-[#131C31] via-[#0F172A] to-[#0B111E]">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, rgba(200, 162, 83, 0.28), transparent 45%), radial-gradient(circle at 80% 15%, rgba(59, 130, 246, 0.14), transparent 40%)',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C8A253]/20 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C8A253]/50 bg-[#182238] text-[#DFB968] shadow-lg shadow-black/40">
                <Search className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono-code text-xs tracking-[0.22em] text-[#C8A253]">
                  DETECTIVE BUREAU · 고2 주제탐구독서
                </p>
                <h1 className="font-serif-kr text-xl font-bold tracking-wide text-[#F6EFE0] sm:text-2xl">
                  THE READING DETECTIVES
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#C8A253]/30 bg-[#141D30]/90 px-4 py-1.5 text-xs text-[#D9D0BE]">
              <Fingerprint className="h-4 w-4 text-[#C8A253]" />
              <span>해결한 사건</span>
              <span className="font-mono-code font-semibold text-[#DFB968]">
                {solvedCount} / {CASES.length}
              </span>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A253]/35 bg-[#C8A253]/10 px-3.5 py-1 text-xs font-medium text-[#DFB968]">
                <KeyRound className="h-3.5 w-3.5" />
                <span>탐정 사무실 · A Mystery Reading Experience</span>
              </div>

              <h2 className="font-serif-kr mt-5 text-3xl font-bold leading-snug text-[#FAF5EA] sm:text-4xl lg:text-[42px]">
                읽어라. 의심하라.
                <br />
                <span className="text-[#DFB968]">진실을 밝혀라.</span>
              </h2>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#B9C0CE] sm:text-lg">
                사건 파일 속 진술서, 출입 기록, 메신저, 통계 자료를 직접 대조하며 숨겨진 모순을
                찾아내는 추리형 독서 수사 공간입니다. 정답을 찍는 것이 아니라,{' '}
                <strong className="font-semibold text-[#EFE7D6]">
                  근거를 정확히 읽어 내는 탐정의 눈
                </strong>
                을 기릅니다.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={onOpenArchive}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-[#C8A253] px-6 py-3 text-sm font-bold text-[#0B111E] shadow-lg shadow-[#C8A253]/20 transition hover:bg-[#DFB968] active:scale-[0.99]"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span>사건 파일 보관함 열기</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => onSelectCase(activeCase.id)}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border border-[#C8A253]/40 bg-[#162036] px-5 py-3 text-sm font-semibold text-[#F2E9D8] transition hover:border-[#DFB968] hover:bg-[#1C2842]"
                >
                  <FileSearch className="h-4 w-4 text-[#DFB968]" />
                  <span>
                    {activeStatus === 'in_progress'
                      ? `수사 이어하기 · ${activeCase.caseNumber}`
                      : `바로 수사 시작 · ${activeCase.caseNumber}`}
                  </span>
                </button>
              </div>
            </div>

            {/* Active Desk Dossier Card */}
            <div className="lg:col-span-5">
              <div className="paper-sheet relative rounded-2xl p-6">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-code text-xs font-semibold tracking-widest text-[#8B6A2B]">
                      DESK BRIEFING · {activeCase.caseNumber}
                    </span>
                    <h3 className="font-serif-kr mt-1 text-xl font-bold text-[#1A1F29]">
                      {activeCase.title}
                    </h3>
                  </div>
                  <span className="classified-stamp rounded px-2 py-0.5 font-mono-code text-[10px] font-bold">
                    CONFIDENTIAL
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#3E4552]">{activeCase.summary}</p>

                <div className="mt-4 rounded-lg border border-[#C8A253]/35 bg-[#EFE6D3]/70 p-3">
                  <p className="text-xs font-semibold text-[#7A5B1F]">핵심 읽기 전략</p>
                  <p className="mt-0.5 text-sm font-medium text-[#1F242D]">
                    {activeCase.readingStrategy}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#D8CCB4] pt-4 text-xs text-[#59606E]">
                  <span>증거 자료 {activeCase.documents.filter((d) => !d.lockedBy).length}건 + 숨은 자료</span>
                  <button
                    onClick={() => onSelectCase(activeCase.id)}
                    className="inline-flex items-center gap-1 font-bold text-[#7C5A1A] hover:underline"
                  >
                    <span>사건 브리핑 보기</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desk Manual: 5 Rules & 50-minute Session Flow */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Detective ID + Rank + Badges */}
        <div className="mb-8 grid gap-6 lg:grid-cols-12">
          <section className="paper-sheet relative overflow-hidden rounded-2xl p-6 lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[11px] font-bold tracking-widest text-[#8B6A2B]">DETECTIVE ID CARD</span>
              <IdCard className="h-5 w-5 text-[#8A6728]" />
            </div>
            <p className="font-serif-kr mt-3 text-2xl font-black text-[#1A1F29]">{rank.title}</p>
            <p className="font-mono-code text-xs text-[#6B5120]">LEVEL {rank.level} · 배지 {earned.length}개</p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#E3D6BC]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#C8A253] to-[#8A6728] transition-all duration-700" style={{ width: `${Math.round(rank.ratio * 100)}%` }} />
            </div>
            <p className="mt-1.5 text-[11px] text-[#6F6656]">
              {rank.nextTitle ? `배지 ${rank.toNext}개 더 모으면 '${rank.nextTitle}' 승급` : '최고 등급에 도달했습니다!'}
            </p>

            <div className="mt-5 space-y-2.5 border-t border-dashed border-[#CBBBA0] pt-4">
              <label className="block text-[11px] font-bold text-[#6E5019]">
                탐정 코드명
                <input
                  value={profile.codename}
                  maxLength={12}
                  onChange={(e) => updateProfile({ codename: e.target.value })}
                  placeholder="예: 밤부엉이, 은여우"
                  className="mt-1 w-full rounded-lg border border-[#D4C4A5] bg-[#FFFDF8] px-3 py-2 text-sm font-medium text-[#1F242D] placeholder:text-[#A39A8A] focus:border-[#8A6728] focus:outline-none"
                />
              </label>
              <label className="block text-[11px] font-bold text-[#6E5019]">
                모둠
                <input
                  value={profile.team}
                  maxLength={10}
                  onChange={(e) => updateProfile({ team: e.target.value })}
                  placeholder="예: 3모둠"
                  className="mt-1 w-full rounded-lg border border-[#D4C4A5] bg-[#FFFDF8] px-3 py-2 text-sm font-medium text-[#1F242D] placeholder:text-[#A39A8A] focus:border-[#8A6728] focus:outline-none"
                />
              </label>
              <p className="text-[10px] leading-snug text-[#7A7060]">개인정보 보호를 위해 실명 대신 코드명을 써 주세요.</p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#DFB968]" />
                <h3 className="font-serif-kr text-lg font-bold text-[#FAF5EA]">탐정 배지 진열장</h3>
              </div>
              <span className="font-mono-code text-xs font-bold text-[#C8A253]">{earned.length} / 11</span>
            </div>
            <p className="mt-1 text-xs text-[#94A0B8]">
              정답보다 <strong className="text-[#E4DCCB]">근거를 찾아내는 행동</strong>에 배지가 주어집니다. 판단 유보도 훌륭한 추리예요.
            </p>
            <div className="mt-4">
              <BadgeShelf earned={earned} />
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* 5 Detective Rules */}
          <section className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-6 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#DFB968]" />
              <h3 className="font-serif-kr text-lg font-bold text-[#F5EFE2]">
                수사 착수 전 필수 수칙 (공통 규칙 5가지)
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#9AA4B8]">
              모든 사건을 수사할 때 아래 다섯 가지 원칙을 지키며 자료를 읽습니다.
            </p>

            <div className="mt-5 space-y-3">
              {DETECTIVE_RULES.map((rule) => (
                <div
                  key={rule.number}
                  className="flex gap-3.5 rounded-xl border border-[#222D45] bg-[#0E1525] p-3.5"
                >
                  <span className="font-mono-code flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#C8A253]/40 bg-[#C8A253]/10 text-xs font-bold text-[#DFB968]">
                    {rule.number}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#F0EAE0]">{rule.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#9AA4B8]">
                      {rule.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 50-min Class Flow + Auto-save Notice */}
          <section className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#26324A] bg-[#131B2E] p-6">
              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 text-[#DFB968]" />
                <h3 className="font-serif-kr text-lg font-bold text-[#F5EFE2]">
                  차시별 수사 진행 흐름 (50분)
                </h3>
              </div>
              <div className="mt-4 space-y-2.5">
                {SESSION_TIMELINE.map((phase) => (
                  <div
                    key={phase.step}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#222D45] bg-[#0E1525] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-code text-xs font-semibold text-[#C8A253]">
                        {phase.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#EFE8DB]">{phase.title}</p>
                        <p className="text-xs text-[#94A0B8]">{phase.description}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-md border border-[#C8A253]/30 bg-[#C8A253]/10 px-2.5 py-1 font-mono-code text-xs font-medium text-[#DFB968]">
                      {phase.minutes}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#C8A253]/25 bg-[#151D31] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#DFB968]">
                <BookOpen className="h-4 w-4" />
                <span>진행 상황 자동 저장 안내</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#B6BECD]">
                수집한 단서, 추리 노트, 의심도 기록, 최종 판정 내용은 현재 브라우저에 자동으로
                저장됩니다. 창을 닫았다가 다시 접속해도 이어서 수사할 수 있습니다.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onOpenTeacher}
            className="inline-flex items-center gap-2 rounded-xl border border-[#29354F] bg-[#111A2C] px-4 py-2.5 text-xs font-semibold text-[#9AA6BE] transition hover:border-[#C8A253]/50 hover:text-[#F2ECE0]"
          >
            <BarChart3 className="h-4 w-4 text-[#C8A253]" /> 교사용 판정 집계판
          </button>
        </div>
      </main>
    </div>
  );
}
