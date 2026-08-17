export function Loader({ progress }) {
  return (
    <div className="loader" aria-live="polite" aria-label="Loading cinematic experience">
      <div className="soap-loader" aria-hidden="true">
        <span />
      </div>
      <p>Loading...</p>
      <strong>{progress}%</strong>
      <div className="loader-bar">
        <i style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
