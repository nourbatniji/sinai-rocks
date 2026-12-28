import { AdminForm } from "@/components/admin/AdminForm";
import { CombosField } from "@/components/admin/CombosField";
import {
  CheckboxGroup,
  SelectField,
  SlugField,
  STATUS_OPTIONS,
  TextField,
  TranslatedField,
} from "@/components/admin/fields";
import type { FormAction } from "@/lib/admin/forms";
import type { StoneDetails } from "@/lib/admin/stones";

const TYPES = [
  { value: "marble", label: "Marble" },
  { value: "granite", label: "Granite" },
];

const HOME_PLACES = [
  { value: "", label: "Not on the home page" },
  { value: "1", label: "1: first, and “Stone of the season” in the menu" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
];

export function StoneForm({
  action,
  stone,
  finishes,
}: {
  action: FormAction;
  stone?: StoneDetails;
  finishes: { id: number; name: string }[];
}) {
  return (
    <AdminForm action={action} cancelHref="/admin/stones">
      <TranslatedField name="name" label="Name" value={stone?.name} />
      <SlugField path="/stone/" example="galala-beige" slug={stone?.slug} />
      <div className="admin-pair">
        <SelectField name="type" label="Type" value={stone?.type} options={TYPES} />
        <SelectField
          name="status"
          label="Who sees it"
          value={stone?.status ?? "PUBLISHED"}
          options={STATUS_OPTIONS}
        />
      </div>
      <TranslatedField
        name="description"
        label="Description"
        hint="Optional. Without it, the stone page shows a standard sentence."
        value={stone?.description}
        long
      />
      <CheckboxGroup
        name="finishes"
        label="Finishes"
        values={stone?.finishes ?? []}
        options={finishes.map(({ id, name }) => ({ value: String(id), label: name }))}
      />
      <TranslatedField
        name="finishNote"
        label="Note about the finishes"
        hint="Optional, such as “Polished finish depends on thickness and size.”"
        value={stone?.finishNote}
      />
      <CombosField value={stone?.combos ?? []} />
      <div className="admin-pair">
        <SelectField
          name="featuredRank"
          label="On the home page"
          hint="The stone that has this place now moves to the old place of this one, or leaves the home page."
          value={String(stone?.featuredRank ?? "")}
          options={HOME_PLACES}
        />
        <TextField
          name="place"
          label="Place in the collection"
          hint="1 is first. Leave it empty for the end of the list."
          inputMode="numeric"
          value={stone && String(stone.place)}
        />
      </div>
    </AdminForm>
  );
}
