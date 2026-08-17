export function Hero() {
  const letters = "F**** CLUB".split("");

  return (
    <section id="hero" className="hero-section cinematic-section" aria-label="F**** club hero">
      <img className="hero-image hero-parallax" src="/images/identity-echo.webp" alt="A fractured portrait in darkness" />
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="hero-copy">
        <p className="micro-label reveal">Chapter 00 / The basement</p>
        <h1 className="hero-title" aria-label="F**** club">
          {letters.map((letter, index) => (
            <span className="hero-letter" style={{ "--i": index }} key={`${letter}-${index}`}>
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </h1>
        <p className="hero-note reveal">"This is your life, and it's ending one minute at a time."</p>
        <a className="enter-button magnetic reveal" href="#initiation">Enter <span aria-hidden="true">↓</span></a>
      </div>
      <a className="scroll-cue magnetic" href="#initiation" aria-label="Scroll to initiation section">
        <span>Scroll</span>
        <i />
      </a>
    </section>
  );
}
