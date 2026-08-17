import { Music2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function SoundToggle() {
  const audioContextRef = useRef(null);
  const oscillatorRef = useRef(null);
  const gainRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    return () => {
      oscillatorRef.current?.stop();
      audioContextRef.current?.close();
    };
  }, []);

  function toggleSound() {
    if (!enabled) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = new AudioContext();
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 72;
      gain.gain.value = 0.025;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      audioContextRef.current = context;
      oscillatorRef.current = oscillator;
      gainRef.current = gain;
      setEnabled(true);
      return;
    }

    const context = audioContextRef.current;
    if (!context) return;
    gainRef.current?.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.2);
    setTimeout(() => {
      oscillatorRef.current?.stop();
      audioContextRef.current?.close();
      oscillatorRef.current = null;
      audioContextRef.current = null;
      gainRef.current = null;
    }, 240);
    setEnabled(false);
  }

  return (
    <button className="sound-toggle magnetic" type="button" onClick={toggleSound} aria-pressed={enabled}>
      {enabled ? <Music2 size={17} /> : <VolumeX size={17} />}
      <span>{enabled ? "Sound" : "Muted"}</span>
    </button>
  );
}
