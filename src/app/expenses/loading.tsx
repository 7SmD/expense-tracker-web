export default function Loading() {
  return (
    <div aria-busy="true" className="loading-state">
      <span aria-hidden="true" className="loading-spinner" />
      <div>
        <strong>Getting your expenses</strong>
        <p>Just a moment while we bring everything together.</p>
      </div>
    </div>
  );
}
