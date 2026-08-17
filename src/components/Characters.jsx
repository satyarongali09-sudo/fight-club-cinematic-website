const chapters = [
  { name: "THE NARRATOR", number: "02", image: "/images/meeting.jpg", quote: "He has everything he was told to want. None of it feels like a life." },
  { name: "TYLER DURDEN", number: "03", image: "/images/letting-go.webp", quote: "You are not special. You're not a beautiful and unique snowflake. You're the same decaying organic matter as everything else. We're all part of the same compost heap. We're all singing, all dancing crap of the world." },
  { name: "THE OTHER SELF", number: "04", image: "/images/other-self.png", quote: "The things you used to own, now they own you. Stop trying to control everything and let go." }
];

export function Characters() {
  return (
    <section id="characters" className="characters-section">
      {chapters.map((chapter) => (
        <article className="story-panel cinematic-section" key={chapter.name}>
          <img className="story-image" src={chapter.image} alt="" />
          <div className="story-copy">
            <p className="micro-label">Chapter {chapter.number}</p>
            <h2>{chapter.name}</h2>
            <blockquote>{chapter.quote}</blockquote>
          </div>
        </article>
      ))}
    </section>
  );
}
