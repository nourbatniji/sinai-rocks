const NOTICES: Record<string, string> = {
  saved: "Saved. The website shows the change on its next visit.",
  created: "Saved. Now you can add photos below.",
  deleted: "Deleted.",
};

// The green line after a save. The page's address says which one: ?done=saved
export function Notice({ done }: { done: string | string[] | undefined }) {
  const text = typeof done === "string" ? NOTICES[done] : undefined;
  return text ? (
    <p className="admin-notice" role="status">
      {text}
    </p>
  ) : null;
}
