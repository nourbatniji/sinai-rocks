import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/AdminForm";
import { TextField, TranslatedField } from "@/components/admin/fields";
import { PageHead } from "@/components/admin/PageHead";
import { getContentTexts } from "@/lib/admin/content";
import { CONTENT_GROUPS, isTranslated } from "@/lib/admin/content-groups";
import { saveContent } from "../actions";

export const metadata: Metadata = { title: "Edit texts" };

type Props = { params: Promise<{ group: string }> };

export default async function ContentGroupPage({ params }: Props) {
  const { group: slug } = await params;
  const group = CONTENT_GROUPS.find((item) => item.slug === slug);
  if (!group) notFound();

  const saved = await getContentTexts(group.fields.map((field) => field.key));

  return (
    <>
      <PageHead title={group.title} back={{ href: "/admin/content", label: "Content" }} />
      <p className="admin-hint">{group.where}</p>
      <AdminForm action={saveContent.bind(null, group.slug)} cancelHref="/admin/content">
        {group.fields.map((field) =>
          isTranslated(field) ? (
            <TranslatedField
              key={field.key}
              name={field.key}
              label={field.label}
              hint={field.hint}
              value={saved[field.key]}
              long={field.kind === "long-texts"}
            />
          ) : (
            <TextField
              key={field.key}
              name={field.key}
              label={field.label}
              hint={field.hint}
              value={saved[field.key]?.en}
              dir="ltr"
            />
          ),
        )}
      </AdminForm>
    </>
  );
}
