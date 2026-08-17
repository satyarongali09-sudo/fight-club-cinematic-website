import { X } from "lucide-react";
import { useEffect, useState } from "react";
const gallery = [
  { title: "Basement pressure", image: "/images/basement.jpg" },
  { title: "Stay insane", image: "/images/insane.jpg" },
  { title: "Durden file", image: "/images/tyler-id.jpg" },
  { title: "The commute", image: "/images/train.jpg" },
  { title: "Office afterlife", image: "/images/office.jpg" },
  { title: "Private meeting", image: "/images/meeting.jpg" }
];

export function Gallery() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight" && active !== null) setActive((active + 1) % gallery.length);
      if (event.key === "ArrowLeft" && active !== null) setActive((active - 1 + gallery.length) % gallery.length);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  return (
    <section id="gallery" className="gallery-section cinematic-section">
      <div className="section-heading reveal">
        <p className="micro-label">Gallery</p>
        <h2>Original fragments, no borrowed frames.</h2>
      </div>
      <div className="masonry-grid">
        {gallery.map((item, index) => (
          <button className={`gallery-tile tile-${index + 1} magnetic`} type="button" key={item.title} onClick={() => setActive(index)}>
            <img src={item.image} alt={item.title} />
            <span>{item.title}</span>
          </button>
        ))}
      </div>
      {active !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={gallery[active].title}>
          <button className="lightbox-close magnetic" type="button" onClick={() => setActive(null)} aria-label="Close gallery image">
            <X size={22} />
          </button>
          <div className={`lightbox-art tile-${active + 1}`}>
            <img src={gallery[active].image} alt={gallery[active].title} />
            <span>{gallery[active].title}</span>
          </div>
        </div>
      )}
    </section>
  );
}
