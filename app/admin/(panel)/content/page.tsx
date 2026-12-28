import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { CONTENT_GROUPS } from "@/lib/admin/content-groups";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Content" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ContentPage({ searchParams }: Props) {
  await requireAdmin();
  const { done } = await searchParams;

  return (
    <>
      <PageHead title="Content" />
      <Notice done={done} />
      <table className="admin-table">
        <thead>
          <tr>
            <th>What</th>
            <th>Where it shows</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Link href="/admin/content/photos">Website photos</Link>
            </td>
            <td>Banner, story, process and About page</td>
          </tr>
          {CONTENT_GROUPS.map((group) => (
            <tr key={group.slug}>
              <td>
                <Link href={`/admin/content/${group.slug}`}>{group.title}</Link>
              </td>
              <td>{group.where}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
