export function LoadState({ problem, retry }: { problem: string; retry: () => void }) {
  if (!problem) return <p className="py-10 text-soft">Loading…</p>;
  return (
    <div role="alert" className="py-10">
      <p className="text-danger">{problem}</p>
      <button type="button" onClick={retry} className="button button-line mt-4">
        Try again
      </button>
    </div>
  );
}
