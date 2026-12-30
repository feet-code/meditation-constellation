import { useCallback, useEffect, useRef, useState } from 'react';
import DurationWheel from './DurationWheel';
import Constellation, { type Participant } from './Constellation';
import { loadConstellationGeometry, type ConstellationGeometry } from './geometry';

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export default function App() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(15);
  const [seconds, setSeconds] = useState(0);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [geometry, setGeometry] = useState<ConstellationGeometry | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [fadingOut, setFadingOut] = useState(false);
  const inactiveStartedAt = useRef<number | null>(null);
  const inactiveTimeout = useRef<number | null>(null);
  const finishRef = useRef<() => void>(() => undefined);

  const durationSeconds = hours * 3600 + minutes * 60 + seconds;
  const remainingSeconds = endAt === null ? durationSeconds : Math.max(0, Math.ceil((endAt - now) / 1000));
  const liveCount = participants.filter((person) => !person.fadeAt).length;
  const hasSession = sessionActive || fadingOut;

  const finishSession = useCallback(() => {
    if (!sessionActive) return;
    const finishedAt = Date.now();
    setParticipants((current) => current.map((person) => person.isYou ? { ...person, fadeAt: finishedAt } : person));
    setSessionActive(false);
    setFadingOut(true);
    setNow(finishedAt);
    window.setTimeout(() => {
      setParticipants([]);
      setFadingOut(false);
      setEndAt(null);
    }, 1500);
  }, [sessionActive]);

  useEffect(() => {
    finishRef.current = finishSession;
  }, [finishSession]);

  useEffect(() => {
    if (!sessionActive) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [sessionActive]);

  useEffect(() => {
    let cancelled = false;
    loadConstellationGeometry()
      .then((result) => { if (!cancelled) setGeometry(result); })
      .catch((error: unknown) => console.error('Unable to prepare constellation geometry:', error));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const markInactive = () => {
      if (inactiveStartedAt.current !== null) return;
      inactiveStartedAt.current = Date.now();
      inactiveTimeout.current = window.setTimeout(() => finishRef.current(), 5 * 60 * 1000);
    };
    const markActive = () => {
      if (document.hidden || !document.hasFocus()) return;
      const inactiveFor = inactiveStartedAt.current === null ? 0 : Date.now() - inactiveStartedAt.current;
      if (inactiveTimeout.current !== null) window.clearTimeout(inactiveTimeout.current);
      inactiveTimeout.current = null;
      inactiveStartedAt.current = null;
      if (inactiveFor >= 5 * 60 * 1000) finishRef.current();
      setNow(Date.now());
    };
    const handleVisibility = () => document.hidden ? markInactive() : markActive();
    const handleBlur = () => markInactive();
    const handleFocus = () => markActive();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      if (inactiveTimeout.current !== null) window.clearTimeout(inactiveTimeout.current);
    };
  }, []);

  const choosePoint = useCallback(() => {
    if (!geometry) return -1;
    const occupied = new Set(participants.map((person) => person.pointIndex));
    const available: number[] = [];
    for (let i = 0; i < geometry.points.length; i += 1) {
      if (!occupied.has(i)) available.push(i);
    }
    if (available.length === 0) return -1;
    return available[Math.floor(Math.random() * available.length)];
  }, [participants, geometry]);

  const startSession = () => {
    if (durationSeconds <= 0 || sessionActive || fadingOut || !geometry) return;
    const pointIndex = choosePoint();
    if (pointIndex < 0) return;
    const startedAt = Date.now();
    setNow(startedAt);
    setEndAt(startedAt + durationSeconds * 1000);
    setParticipants([{ id: 'you', pointIndex, isYou: true, joinedAt: startedAt }]);
    setSessionActive(true);
  };

  return (
    <main className="app-shell">
      <div className="cosmic-background" aria-hidden="true" />
      <Constellation participants={participants} geometry={geometry} />

      <header className="top-bar" aria-live="polite">
        <div className="live-count">
          <span className="live-count-number">{liveCount}</span>
          <span className="live-count-label">MEDITATING</span>
        </div>
      </header>

      <section className={`control-deck${hasSession ? ' in-session' : ''}`}>
        {!hasSession ? (
          <>
            <div className="duration-label">DURATION</div>
            <div className="duration-picker" aria-label="Choose meditation duration">
              <DurationWheel label="hr" value={hours} max={23} onChange={setHours} />
              <span className="duration-separator">:</span>
              <DurationWheel label="min" value={minutes} max={59} onChange={setMinutes} />
              <span className="duration-separator">:</span>
              <DurationWheel label="sec" value={seconds} max={59} onChange={setSeconds} />
            </div>
            <button className="start-button" type="button" onClick={startSession} disabled={durationSeconds <= 0 || !geometry}>
              start
            </button>
          </>
        ) : (
          <>
            <div className="timer-state-label">{remainingSeconds === 0 ? 'COMPLETE' : 'REMAINING'}</div>
            <div className="countdown" aria-live="off">{formatTime(remainingSeconds)}</div>
            <button className="finish-button" type="button" onClick={finishSession} disabled={!sessionActive}>
              finish
            </button>
          </>
        )}
      </section>

      <div className="screen-reader-only" aria-live="polite">
        {liveCount} {liveCount === 1 ? 'person is' : 'people are'} meditating.
      </div>
    </main>
  );
}
