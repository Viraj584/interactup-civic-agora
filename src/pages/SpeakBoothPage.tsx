import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useAppState, type CertificateRecord } from '../state/useAppState';
import { motionStore } from '../state/motionStore';
import {
  Badge,
  Button,
  Card,
  Eyebrow,
  MetricTile,
  SegmentTabs,
  cn,
} from '../components/ui/Primitives';
import { SpeakWaveform } from '../visuals/SpeakWaveform';
import { ResonanceObservatory } from '../scene/ResonanceObservatory';
import {
  CAMPUS_CHAPTERS,
  SPEAK_PROMPTS,
  type SpeakPromptCategory,
} from '../data/interactupData';

const CHALLENGE_DURATION = 30;
const FILLER_REGEX = /\b(um+|uh+|like|basically|actually|literally|you know)\b/gi;

const CATEGORIES: Array<{ id: SpeakPromptCategory | 'All'; label: string }> = [
  { id: 'All', label: 'All Tracks' },
  { id: 'Strategy & Case', label: 'Strategy & Case' },
  { id: 'Mock Press', label: 'Mock Press' },
  { id: 'Founder Pitch', label: 'Founder Pitch' },
  { id: 'Campus & Ethics', label: 'Campus & Ethics' },
];

const SAMPLE_DEMO_SCRIPT =
  'In 30 seconds, our priority is protecting student trust while turning a sudden constraint into an open stage. First, we convert the cancelled keynote into a live peer-judged case sprint with alumni mentors. Second, we stream every 30-second pitch across chapters so attendance grows organically. Third, we publish transparent outcomes so every participant leaves with a verifiable portfolio artifact.';

export function SpeakBoothPage(): React.JSX.Element {
  const {
    addSpeakSession,
    mintCertificate,
    speakSessions,
    streakXp,
    navigate,
  } = useAppState();

  const [category, setCategory] = useState<SpeakPromptCategory | 'All'>('All');
  const [promptIdx, setPromptIdx] = useState(0);
  const [mode, setMode] = useState<'simulated' | 'microphone'>('simulated');
  const [micError, setMicError] = useState<string | null>(null);

  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(CHALLENGE_DURATION);
  const [energy, setEnergy] = useState<number>(0);
  const [peakEnergy, setPeakEnergy] = useState<number>(0);
  const [transcript, setTranscript] = useState<string>('');
  const [holderName, setHolderName] = useState<string>('Student Builder');
  const [finished, setFinished] = useState(false);
  const [bankedCert, setBankedCert] = useState<CertificateRecord | null>(null);
  const [bankedXp, setBankedXp] = useState<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const filteredPrompts = useMemo(
    () =>
      category === 'All'
        ? SPEAK_PROMPTS
        : SPEAK_PROMPTS.filter((p) => p.category === category),
    [category]
  );

  const activePrompt = filteredPrompts[promptIdx % filteredPrompts.length] ?? SPEAK_PROMPTS[0];

  const stopAudioCapture = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    motionStore.voiceEnergy = 0;
  }, []);

  useEffect(() => () => stopAudioCapture(), [stopAudioCapture]);

  const finishSession = useCallback(() => {
    stopAudioCapture();
    setRunning(false);
    setFinished(true);
    setEnergy(0);
  }, [stopAudioCapture]);

  // Countdown + acoustic energy loop
  useEffect(() => {
    if (!running) return;
    startTimeRef.current = performance.now();

    const timerInterval = window.setInterval(() => {
      const elapsedSec = (performance.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, CHALLENGE_DURATION - elapsedSec);
      setTimeLeft(remaining);
      if (remaining <= 0.05) {
        window.clearInterval(timerInterval);
        finishSession();
      }
    }, 100);

    const dataArray = new Uint8Array(64);
    const sampleEnergy = (now: number) => {
      let nextEnergy = 0;
      if (mode === 'microphone' && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        nextEnergy = Math.min(1, (sum / dataArray.length / 110) * 1.35);
      } else {
        const t = now / 1000;
        const speechCadence =
          0.36 +
          0.26 * Math.sin(t * 5.2) +
          0.18 * Math.cos(t * 8.9) +
          (transcript.length > 0 ? 0.14 : 0);
        nextEnergy = Math.max(0.12, Math.min(0.95, speechCadence));
      }
      setEnergy(nextEnergy);
      setPeakEnergy((prev) => Math.max(prev, nextEnergy));
      motionStore.voiceEnergy = nextEnergy;
      rafRef.current = window.requestAnimationFrame(sampleEnergy);
    };

    rafRef.current = window.requestAnimationFrame(sampleEnergy);
    return () => {
      window.clearInterval(timerInterval);
      window.cancelAnimationFrame(rafRef.current);
      motionStore.voiceEnergy = 0;
    };
  }, [running, mode, finishSession, transcript.length]);

  const handleStart = async () => {
    setMicError(null);
    setFinished(false);
    setBankedCert(null);
    setBankedXp(null);
    setTimeLeft(CHALLENGE_DURATION);
    setPeakEnergy(0);

    if (mode === 'microphone') {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Microphone API unavailable in this browser');
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        streamRef.current = stream;
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      } catch {
        setMicError(
          'Microphone access unavailable or declined — switched seamlessly to Interactive Simulator mode.'
        );
        setMode('simulated');
      }
    }
    setRunning(true);
  };

  const handleReset = () => {
    stopAudioCapture();
    setRunning(false);
    setFinished(false);
    setTimeLeft(CHALLENGE_DURATION);
    setEnergy(0);
    setPeakEnergy(0);
    setBankedCert(null);
    setBankedXp(null);
  };

  const elapsedUsed = Math.max(1, Math.round(CHALLENGE_DURATION - timeLeft));
  const words = useMemo(
    () =>
      transcript
        .trim()
        .split(/\s+/)
        .filter(Boolean),
    [transcript]
  );
  const fillerCount = useMemo(() => {
    const matches = transcript.match(FILLER_REGEX);
    return matches ? matches.length : 0;
  }, [transcript]);

  const computedWpm = useMemo(() => {
    if (words.length > 0) {
      return Math.min(220, Math.max(60, Math.round((words.length / elapsedUsed) * 60)));
    }
    return finished || running ? 132 : 0;
  }, [words.length, elapsedUsed, finished, running]);

  const confidenceIndex = useMemo(() => {
    if (!finished && !running) return 0;
    const paceBonus = computedWpm >= 110 && computedWpm <= 160 ? 18 : 10;
    const energyBonus = Math.round(peakEnergy * 24);
    const fillerPenalty = Math.min(20, fillerCount * 4);
    return Math.max(58, Math.min(99, 58 + paceBonus + energyBonus - fillerPenalty));
  }, [finished, running, computedWpm, peakEnergy, fillerCount]);

  const handleBankAndMint = () => {
    const session = addSpeakSession({
      prompt: activePrompt.title,
      category: activePrompt.category,
      durationSec: elapsedUsed,
      wpm: computedWpm || 134,
      fillerCount,
      peakEnergy: Number(peakEnergy.toFixed(2)),
      mode,
    });
    const cert = mintCertificate({
      holderName: holderName.trim() || 'Student Builder',
      program: `Speak Booth 2.0 · ${activePrompt.category}`,
      campus: 'InteractUp Open Civic Studio',
      tier: confidenceIndex >= 86 ? 'Gold 1 Orator' : 'Silver 1 Speaker',
    });
    setBankedXp(session.xpEarned + 50);
    setBankedCert(cert);
  };

  return (
    <div className="container-civic space-y-10 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
        <div className="max-w-2xl space-y-2">
          <Eyebrow dot="live">Speak Booth 2.0 · Live Acoustic Lab</Eyebrow>
          <h1 className="display-hero text-[var(--color-text)]">
            The 30-Second <span className="italic text-[var(--color-accent)]">Speaker Booth.</span>
          </h1>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)] sm:text-base">
            Respond to high-stakes Mock Press, Case, and Founder prompts under a live 30-second
            clock. Your acoustic energy ripples directly into the 3D observatory and banks Streak XP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="verified">Current Streak: {streakXp} XP</Badge>
          <Button size="sm" variant="secondary" onClick={() => navigate('/arena')}>
            View Ladder & Certs
          </Button>
        </div>
      </div>

      {/* Category & Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentTabs
          items={CATEGORIES}
          value={category}
          onChange={(next) => {
            setCategory(next);
            setPromptIdx(0);
          }}
          layoutId="speak-category"
          size="sm"
          ariaLabel="Prompt track"
        />

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Input mode">
          <button
            type="button"
            aria-pressed={mode === 'simulated'}
            onClick={() => {
              if (!running) setMode('simulated');
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              mode === 'simulated'
                ? 'border-[var(--color-accent-secondary)] bg-[color-mix(in_srgb,var(--color-accent-secondary)_12%,var(--color-surface))] text-[var(--color-text)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            )}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Interactive Simulator
          </button>
          <button
            type="button"
            aria-pressed={mode === 'microphone'}
            onClick={() => {
              if (!running) setMode('microphone');
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              mode === 'microphone'
                ? 'border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_12%,var(--color-surface))] text-[var(--color-text)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
            )}
          >
            {mode === 'microphone' ? (
              <Mic className="h-3.5 w-3.5" />
            ) : (
              <MicOff className="h-3.5 w-3.5" />
            )}
            Live Microphone
          </button>
        </div>
      </div>

      {micError ? (
        <div className="rounded-[12px] border border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-surface))] px-4 py-2.5 text-xs text-[var(--color-text)]">
          {micError}
        </div>
      ) : null}

      {/* Main Two-Column Arena */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Prompt + Timer + Waveform + Transcript */}
        <div className="space-y-5 lg:col-span-7">
          <Card variant="default" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="accent">{activePrompt.category}</Badge>
                <span className="font-mono-tabular text-xs text-[var(--color-text-muted)]">
                  {activePrompt.targetStructure}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Shuffle className="h-3.5 w-3.5" />}
                disabled={running}
                onClick={() => setPromptIdx((prev) => (prev + 1) % filteredPrompts.length)}
              >
                Shuffle Prompt
              </Button>
            </div>

            <div>
              <h2 className="font-display text-2xl leading-snug text-[var(--color-text)] sm:text-3xl">
                {activePrompt.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text)] sm:text-base">
                “{activePrompt.prompt}”
              </p>
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                Coach cue: {activePrompt.contextHint}
              </p>
            </div>

            {/* Timer + Primary Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
              <div>
                <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                  Impromptu Clock
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[var(--color-text)] sm:text-4xl">
                  {timeLeft.toFixed(1)}s
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!running ? (
                  <Button
                    size="lg"
                    leftIcon={<Play className="h-4 w-4" />}
                    onClick={handleStart}
                  >
                    Start 30s Challenge
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="primary"
                    leftIcon={<Square className="h-4 w-4" />}
                    onClick={finishSession}
                  >
                    Finish & Analyze
                  </Button>
                )}
                <Button
                  size="md"
                  variant="secondary"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={handleReset}
                >
                  Reset
                </Button>
              </div>
            </div>
          </Card>

          <SpeakWaveform energy={energy} active={running} mode={mode} />

          {/* Live Transcript / Pacing Pad */}
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="speak-transcript"
                className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]"
              >
                Speech Script / Live Filler-Word Analyzer
              </label>
              <button
                type="button"
                onClick={() => setTranscript(SAMPLE_DEMO_SCRIPT)}
                className="font-mono-tabular text-xs text-[var(--color-accent)] hover:underline"
              >
                Load sample 30s response
              </button>
            </div>
            <textarea
              id="speak-transcript"
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Type your talking points or paste a spoken take to test real-time WPM and filler-word detection (um, uh, like, basically)..."
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]"
            />
          </Card>
        </div>

        {/* Right 5 cols: Live Telemetry + 3D Resonance + Scorecard */}
        <div className="space-y-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            <MetricTile
              label="Speaking Pace"
              value={computedWpm ? `${computedWpm} WPM` : '—'}
              hint="Target: 120–155 WPM"
              accent="default"
            />
            <MetricTile
              label="Filler Words"
              value={fillerCount}
              hint="um · uh · like · basically"
              accent={fillerCount === 0 ? 'secondary' : 'primary'}
            />
            <MetricTile
              label="Peak Energy"
              value={`${Math.round(peakEnergy * 100)}%`}
              hint="Vocal projection level"
              accent="primary"
            />
            <MetricTile
              label="Confidence Index"
              value={confidenceIndex ? `${confidenceIndex}/100` : '—'}
              hint="Pacing + clarity composite"
              accent="secondary"
            />
          </div>

          {finished ? (
            <Card variant="accent" className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Eyebrow dot="live">Post-Speech Diagnostic</Eyebrow>
                <Badge variant="verified">
                  {bankedCert ? 'XP Banked & Certified' : 'Ready to Bank XP'}
                </Badge>
              </div>
              <p className="text-sm text-[var(--color-text)]">
                Strong composure across <strong>{elapsedUsed}s</strong> on{' '}
                <strong>{activePrompt.title}</strong>. Bank this session into your Streak Ladder and
                mint a verifiable InteractUp certificate ID.
              </p>

              {bankedCert ? (
                <div className="space-y-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-accent-secondary)]">
                    <CheckCircle2 className="h-4 w-4" />
                    +{bankedXp} XP Banked (Session + 50 XP Cert Bonus)
                  </div>
                  <p className="font-mono-tabular text-xs text-[var(--color-text)]">
                    Verified ID: <strong>{bankedCert.id}</strong> ({bankedCert.tier})
                  </p>
                  <Button
                    size="sm"
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                    onClick={() => navigate('/arena')}
                  >
                    Verify {bankedCert.id} in Arena
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[var(--color-text-muted)]">
                      Name on Minted Certificate
                    </span>
                    <input
                      type="text"
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)]"
                    />
                  </label>
                  <Button
                    fullWidth
                    leftIcon={<Award className="h-4 w-4" />}
                    onClick={handleBankAndMint}
                  >
                    Bank Streak XP & Mint Certificate ID
                  </Button>
                </div>
              )}
            </Card>
          ) : null}

          <ResonanceObservatory
            nodes={CAMPUS_CHAPTERS}
            compact
            heightClassName="h-[240px]"
          />

          {/* Session Log */}
          <Card padding="sm" className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                Saved Booth Takes ({speakSessions.length})
              </p>
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            </div>
            {speakSessions.length === 0 ? (
              <p className="text-xs text-[var(--color-text-muted)]">
                Complete a 30s challenge and bank XP to record your speaking telemetry here.
              </p>
            ) : (
              <ul className="space-y-2">
                {speakSessions.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--color-text)]">{s.prompt}</p>
                      <p className="font-mono-tabular text-[10px] text-[var(--color-text-muted)]">
                        {s.durationSec}s · {s.wpm} WPM · {s.fillerCount} fillers
                      </p>
                    </div>
                    <Badge variant="verified">+{s.xpEarned} XP</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default SpeakBoothPage;
