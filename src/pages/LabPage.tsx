import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Circle, Lock, RotateCcw, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { LAB_EXERCISES, type LabExercise } from '@/content/labExercises';
import { WORLD_META_BY_ID } from '@/content/worldMeta';
import { WORLD_STUBS } from '@/components/map/MapPath';
import { isWorldUnlocked } from '@/engine/unlock';
import {
  LAB_SANDBOX,
  buildLabDocument,
  loadLabDone,
  runLabChecks,
  saveLabDone,
  type LabCheckResult,
} from '@/engine/labCheck';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/Button';

const fieldClass =
  'pw-t-colors min-h-[9rem] w-full resize-y rounded-[var(--radius-md)] border-2 border-[var(--line-strong)] bg-[var(--paper)] p-3 font-mono text-[0.875rem] leading-6 text-[var(--ink)]';

/** Bengkel Kode (Pro): type HTML and CSS, see it render, and check the task. Nothing typed here ever runs as script. */
export const LabPage: React.FC = () => {
  const profile = useAppStore((s) => s.profiles[s.activeProfileId]);
  const [params, setParams] = useSearchParams();
  const [done, setDone] = useState<Set<string>>(() => (profile ? loadLabDone(profile.id) : new Set()));

  const open = useMemo(
    () => (profile ? LAB_EXERCISES.filter((ex) => isWorldUnlocked(WORLD_STUBS.find((w) => w.id === ex.worldId)!, profile, WORLD_STUBS)) : []),
    [profile],
  );
  const wanted = params.get('latihan') ?? (params.get('dunia') ? open.find((ex) => ex.worldId === params.get('dunia'))?.id : undefined);
  const current = open.find((ex) => ex.id === wanted) ?? open[0];

  if (!profile) return null;

  if (profile.mode !== 'pro') {
    return (
      <div className="mx-auto max-w-[640px] space-y-3 px-4 py-6">
        <h1 className="pw-h1">Bengkel Kode</h1>
        <p className="pw-body">Bengkel Kode untuk Mode Pro. Di Mode Petualang, kamu belajar lewat cerita dan simulator.</p>
        <Link to="/beranda" className="font-bold text-[var(--world-700)] underline">Kembali ke beranda</Link>
      </div>
    );
  }

  const markDone = (id: string) => {
    const next = new Set(done);
    next.add(id);
    setDone(next);
    saveLabDone(profile.id, next);
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-[var(--gap-group)] px-4 py-6">
      <header className="flex items-start gap-3">
        <Wrench className="mt-1 h-7 w-7 flex-shrink-0 text-[var(--world-700)]" aria-hidden="true" />
        <div>
          <h1 className="pw-h1">Bengkel Kode</h1>
          <p className="pw-small m-0 text-[var(--ink-2)]">
            Ketik HTML dan CSS sungguhan, lihat hasilnya, lalu periksa. Latihan terbuka mengikuti dunia yang sudah kamu buka.
          </p>
        </div>
      </header>

      <div className="grid gap-[var(--gap-group)] lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Daftar latihan" className="order-2 space-y-2 lg:order-1">
          {LAB_EXERCISES.map((ex) => {
            const unlocked = open.includes(ex);
            const isDone = done.has(ex.id);
            const active = current?.id === ex.id;
            return (
              <button
                key={ex.id}
                type="button"
                disabled={!unlocked}
                aria-current={active ? 'true' : undefined}
                onClick={() => setParams({ latihan: ex.id }, { replace: true })}
                className={`pw-card flex min-h-[var(--touch-min)] w-full items-center gap-2 px-3 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60 ${
                  active ? 'border-[var(--world-600)]' : ''
                } ${unlocked ? 'cursor-pointer' : ''}`}
              >
                {!unlocked ? (
                  <Lock className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                ) : isDone ? (
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-[var(--ok-600)]" aria-hidden="true" />
                ) : (
                  <Circle className="h-4 w-4 flex-shrink-0 text-[var(--ink-3)]" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="pw-small block font-bold">{ex.title}</span>
                  <span className="pw-small block text-[var(--ink-2)]">
                    {WORLD_META_BY_ID[ex.worldId]?.title}
                    {isDone ? ' · selesai' : ''}
                    {!unlocked ? ' · terkunci' : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* On a phone the editor comes first; the list of tasks follows it. */}
        <div className="order-1 lg:order-2">
          {current ? (
            <Workspace key={current.id} exercise={current} soundEnabled={profile.settings.soundEnabled} onPassed={() => markDone(current.id)} />
          ) : (
            <p className="pw-body">Buka dunia Hutan HTML untuk memulai latihan pertama.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const Workspace: React.FC<{ exercise: LabExercise; soundEnabled: boolean; onPassed: () => void }> = ({
  exercise,
  soundEnabled,
  onPassed,
}) => {
  const [html, setHtml] = useState(exercise.starterHtml);
  const [css, setCss] = useState(exercise.starterCss ?? '');
  const [doc, setDoc] = useState(() => buildLabDocument(exercise.starterHtml, exercise.starterCss ?? ''));
  const [results, setResults] = useState<LabCheckResult[] | null>(null);
  const [hint, setHint] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const pendingCheck = useRef(false);

  // The preview follows the typing after a short pause, so it does not re-render on every key.
  useEffect(() => {
    const id = window.setTimeout(() => setDoc(buildLabDocument(html, css)), 350);
    return () => window.clearTimeout(id);
  }, [html, css]);

  const check = () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    const res = runLabChecks(doc, exercise.checks);
    setResults(res);
    if (res.every((r) => r.ok)) onPassed();
  };

  const onCheck = () => {
    const latest = buildLabDocument(html, css);
    if (latest === doc) {
      check();
    } else {
      pendingCheck.current = true;
      setDoc(latest);
    }
  };

  const reset = () => {
    setHtml(exercise.starterHtml);
    setCss(exercise.starterCss ?? '');
    setResults(null);
  };

  const allOk = results?.every((r) => r.ok);

  return (
    <section aria-labelledby="lab-title" className="space-y-4">
      <div>
        <h2 id="lab-title" className="pw-h2">{exercise.title}</h2>
        <p className="pw-body m-0">{exercise.task}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="pw-small font-bold">HTML</span>
            <textarea
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className={fieldClass}
            />
          </label>
          {exercise.starterCss !== undefined && (
            <label className="block space-y-1">
              <span className="pw-small font-bold">CSS</span>
              <textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className={fieldClass}
              />
            </label>
          )}
        </div>
        <div className="space-y-1">
          <span className="pw-small font-bold">Pratinjau</span>
          <iframe
            ref={frameRef}
            title="Pratinjau hasil kode"
            sandbox={LAB_SANDBOX}
            srcDoc={doc}
            onLoad={() => {
              if (pendingCheck.current) {
                pendingCheck.current = false;
                check();
              }
            }}
            className="h-[12rem] w-full rounded-[var(--radius-md)] border-2 border-[var(--line-strong)] bg-white md:h-[18rem]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" soundEnabled={soundEnabled} onClick={onCheck}>Periksa</Button>
        <Button variant="ghost" soundEnabled={soundEnabled} onClick={() => setHint((h) => !h)} aria-expanded={hint}>
          {hint ? 'Sembunyikan petunjuk' : 'Lihat petunjuk'}
        </Button>
        <Button variant="ghost" soundEnabled={soundEnabled} onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Ulang dari awal
        </Button>
      </div>

      {hint && <p className="pw-small m-0 rounded-[var(--radius-md)] bg-[var(--paper-2)] p-3">{exercise.hint}</p>}

      <div aria-live="polite">
        {results && (
          <div className="pw-card space-y-2 p-4">
            <p className="pw-body m-0 font-extrabold">{allOk ? 'Semua cek lulus. Latihan selesai!' : 'Belum semua cek lulus.'}</p>
            <ul className="m-0 list-none space-y-1 p-0">
              {results.map((r) => (
                <li key={r.message} className="pw-small flex items-start gap-2">
                  {r.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--ok-600)]" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--warn-700)]" aria-hidden="true" />
                  )}
                  <span>
                    <span className="visually-hidden">{r.ok ? 'Lulus: ' : 'Belum: '}</span>
                    {r.message}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};
