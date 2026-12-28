import type { ReactNode } from "react";
import type { ContactData, ContactField } from "@/lib/contact/fields";

type TextField = Exclude<keyof ContactData, "stones" | "samples" | "catalog">;

// What the form hands to its sections, so each field shows and changes the form's data.
export type FieldTools = {
  // The attributes every text box, list and text area shares.
  control: (name: TextField) => {
    id: string;
    name: string;
    value: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
    onChange: (event: { target: { value: string } }) => void;
  };
  // The message under a field that has to be corrected.
  errorFor: (field: ContactField) => string | undefined;
};

// A label, its field and the message when something is wrong.
export function Field({
  name,
  label,
  required,
  error,
  full,
  children,
}: {
  name: keyof ContactData;
  label: string;
  required?: boolean;
  error?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={["fld", full && "full", error && "err"].filter(Boolean).join(" ")}>
      <label htmlFor={`q-${name}`}>
        {label}
        {required && <sup> *</sup>}
      </label>
      {children}
      {error && (
        <span className="em" id={`q-${name}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
