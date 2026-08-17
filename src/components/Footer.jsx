import { ArrowUp } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer">
      <p className="footer-quote">"You met me at a very strange time in my life."</p>
      <p>Made for educational purposes. Inspired by the visual atmosphere of the film using original graphics.</p>
      <a className="back-top magnetic" href="#hero" aria-label="Back to top">
        <ArrowUp size={18} />
      </a>
    </footer>
  );
}
