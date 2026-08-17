import { useState } from "react";

const rules = [
  "You do not talk about F**** club.",
  "You do not talk about F**** club.",
  "If someone says stop, goes limp, taps out: the fight is over.",
  "Only two people to a fight.",
  "Remove your shirt, shoes, belt.",
  "If this is your first night, you must fight."
];

export function Ritual() {
  const [active, setActive] = useState(0);

  return (
    <section id="rules" className="ritual-section cinematic-section">
      <div className="ritual-image-wrap"><img src="/images/basement.jpg" alt="A basement gathering" /></div>
      <div className="ritual-content">
        <p className="micro-label">Chapter 06 / The ritual</p>
        <div className="rule-stage">
          <b>0{active + 1}</b>
          <h2>{rules[active]}</h2>
          <button className="rule-next magnetic" type="button" onClick={() => setActive((active + 1) % rules.length)}>Next rule</button>
        </div>
      </div>
    </section>
  );
}
