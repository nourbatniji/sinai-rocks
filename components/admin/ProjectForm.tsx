import { AdminForm } from "@/components/admin/AdminForm";
import {
  SelectField,
  SlugField,
  STATUS_OPTIONS,
  TextField,
  TranslatedField,
} from "@/components/admin/fields";
import type { FormAction } from "@/lib/admin/forms";
import type { ProjectDetails } from "@/lib/admin/projects";

export function ProjectForm({
  action,
  project,
  stones,
}: {
  action: FormAction;
  project?: ProjectDetails;
  stones: { value: string; label: string }[];
}) {
  return (
    <AdminForm action={action} cancelHref="/admin/projects">
      <TranslatedField name="title" label="Title" value={project?.title} />
      <SlugField path="/project/" example="courtyard-house" slug={project?.slug} />
      <div className="admin-pair">
        <SelectField
          name="stoneId"
          label="Stone"
          value={String(project?.stoneId ?? "")}
          options={[{ value: "", label: "No stone" }, ...stones]}
        />
        <TextField
          name="year"
          label="Year"
          hint="Optional."
          inputMode="numeric"
          value={project?.year ? String(project.year) : ""}
        />
      </div>
      <TranslatedField
        name="quantity"
        label="Stone and quantity"
        hint="Optional, such as “680 m² of Galala Beige”."
        value={project?.quantity}
      />
      <TranslatedField name="location" label="Location" hint="Optional." value={project?.location} />
      <TranslatedField
        name="sector"
        label="Sector"
        hint="Optional, such as “Private residence”."
        value={project?.sector}
      />
      <TranslatedField
        name="description"
        label="Description for Google"
        hint="Optional. One or two sentences for search results. It does not show on the page."
        value={project?.description}
        long
      />
      <div className="admin-pair">
        <SelectField
          name="status"
          label="Who sees it"
          value={project?.status ?? "PUBLISHED"}
          options={STATUS_OPTIONS}
        />
        <TextField
          name="place"
          label="Place in the list"
          hint="1 is first. Leave it empty for the end of the list."
          inputMode="numeric"
          value={project && String(project.place)}
        />
      </div>
    </AdminForm>
  );
}
