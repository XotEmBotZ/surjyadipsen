export default function Loading() {
  return (
    <div className="bg-canvas grid min-h-64 place-items-center px-4 py-12">
      <p
        role="status"
        className="font-technical-sm bg-surface-card border-primary flex items-center gap-3 border px-4 py-3 uppercase"
      >
        <span
          aria-hidden="true"
          className="bg-primary size-2 motion-safe:animate-pulse"
        />
        Loading…
      </p>
    </div>
  );
}
