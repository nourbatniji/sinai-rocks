import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Not found</h1>
      <p className="admin-hint">It may have been deleted.</p>
      <Link className="admin-btn" href="/admin">
        Back to the overview
      </Link>
    </>
  );
}
