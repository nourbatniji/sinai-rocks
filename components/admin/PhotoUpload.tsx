"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { PhotoTarget } from "@/lib/admin/photo-targets";
import { shrinkPhoto } from "./shrink-photo";

async function upload(file: File, target: PhotoTarget): Promise<string | undefined> {
  let photo: Blob;
  try {
    photo = await shrinkPhoto(file);
  } catch {
    return "This file could not be read. Use a JPG, PNG or WebP photo.";
  }

  const form = new FormData();
  for (const [name, value] of Object.entries(target)) form.set(name, String(value));
  form.set("file", photo, "photo");
  try {
    const response = await fetch("/admin/photos/upload", { method: "POST", body: form });
    if (response.ok) return undefined;
    const { error } = (await response.json()) as { error?: string };
    return error ?? "The photo was not saved.";
  } catch {
    return "The photo was not saved. Check your connection and try again.";
  }
}

// A button that opens the file chooser and uploads what is chosen at once.
export function PhotoUpload({
  target,
  label,
  about,
  several = false,
  ready,
}: {
  target: PhotoTarget;
  label: string;
  about: string; // what the photo is of, for screen readers
  several?: boolean;
  ready: boolean; // whether the photo storage is connected
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [refreshing, startRefresh] = useTransition();
  const busy = progress !== null || refreshing;

  async function send(files: File[]) {
    const problems: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
      const problem = await upload(file, target);
      if (problem) problems.push(files.length > 1 ? `${file.name}: ${problem}` : problem);
    }
    setErrors(problems);
    setProgress(null);
    startRefresh(() => router.refresh());
  }

  return (
    <div className="admin-upload">
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={several}
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = ""; // so the same file can be chosen again
          if (files.length > 0) void send(files);
        }}
      />
      <button
        type="button"
        className="admin-btn"
        disabled={busy || !ready}
        aria-label={`${label}: ${about}`}
        onClick={() => {
          setErrors([]);
          input.current?.click();
        }}
      >
        {busy ? (progress ?? "Please wait…") : label}
      </button>
      <div role="status">
        {errors.map((error) => (
          <p key={error} className="admin-error">
            {error}
          </p>
        ))}
      </div>
    </div>
  );
}
