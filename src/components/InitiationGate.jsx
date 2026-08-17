import { useEffect, useRef, useState } from "react";

export function InitiationGate({ onEnter }) {
  const [ready, setReady] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  function pulse() {
    if (audioRef.current) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(44, context.currentTime);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.45);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.5);
    audioRef.current = context;
    window.setTimeout(() => {
      context.close();
      audioRef.current = null;
    }, 700);
  }

  return (
    <section className="initiation-gate" aria-label="F**** club initiation">
      <div className="gate-crt" aria-hidden="true" />
      <div className="gate-poster">
        <h1>Prove it.</h1>
        <p>This isn't about watching. Choose growth over comfort, curiosity over routine, and courage over excuses. If that speaks to you, welcome.</p>
      </div>
      <div className={`gate-final ${ready ? "is-ready" : ""}`}>
        <button type="button" onMouseEnter={pulse} onFocus={pulse} onClick={onEnter}>Enter</button>
      </div>
    </section>
  );
}
