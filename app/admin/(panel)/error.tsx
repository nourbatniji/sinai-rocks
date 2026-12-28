"use client";

export default function PanelError({ retry }: { retry: () => void }) {
  return (
    <>
      <h1>This page did not load</h1>
      <p className="admin-hint">The database may not be answering. Nothing was changed.</p>
      <button type="button" className="admin-btn" onClick={retry}>
        Try again
      </button>
    </>
  );
}
