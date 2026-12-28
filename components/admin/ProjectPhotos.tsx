import { moveProjectPhoto, removeProjectPhoto, saveCaption } from "@/app/admin/photos/actions";
import type { ProjectDetails } from "@/lib/admin/projects";
import { photoUrl } from "@/lib/photos";
import { isStorageReady } from "@/lib/storage";
import { ActionButton } from "./ActionButton";
import { AdminForm } from "./AdminForm";
import { TranslatedField } from "./fields";
import { PhotoFrame, PhotoSize, StorageHint } from "./photo-parts";
import { PhotoUpload } from "./PhotoUpload";

const COVER_WIDTH = 2560;
const PHOTO_WIDTH = 1600;

export function ProjectPhotos({ project }: { project: ProjectDetails }) {
  const { photos, builtIn } = project;

  return (
    <section className="admin-box">
      <h2>Photos</h2>
      <StorageHint />
      {photos.length === 0 && (
        <div className="admin-photo">
          <PhotoFrame src={project.cover} />
          <p className="admin-hint">
            {builtIn > 0
              ? `The website shows the ${builtIn} photos that came with the site. As soon as you upload one, only your own photos show, so upload all of them.`
              : "No photos yet. The first one becomes the cover."}
          </p>
        </div>
      )}
      {photos.length > 0 && (
        <ol className="admin-photos">
          {photos.map((photo, i) => (
            <li key={photo.id}>
              <PhotoFrame src={photoUrl(photo.image.key)} />
              <strong>{i === 0 ? "Cover" : `Photo ${i + 1}`}</strong>
              <PhotoSize photo={photo.image} width={i === 0 ? COVER_WIDTH : PHOTO_WIDTH} />
              <div className="admin-form-end">
                <ActionButton
                  action={moveProjectPhoto.bind(null, photo.id, -1)}
                  about={`Move photo ${i + 1} earlier`}
                  disabled={i === 0}
                >
                  ←
                </ActionButton>
                <ActionButton
                  action={moveProjectPhoto.bind(null, photo.id, 1)}
                  about={`Move photo ${i + 1} later`}
                  disabled={i === photos.length - 1}
                >
                  →
                </ActionButton>
                <ActionButton
                  action={removeProjectPhoto.bind(null, photo.id)}
                  about={`Remove photo ${i + 1}`}
                >
                  Remove
                </ActionButton>
              </div>
              {i > 0 && (
                <details>
                  <summary>{photo.caption?.en ? `Caption: ${photo.caption.en}` : "Add a caption"}</summary>
                  <AdminForm action={saveCaption.bind(null, photo.id)} submitLabel="Save caption">
                    <TranslatedField
                      name={`caption-${photo.id}`}
                      label={`Caption of photo ${i + 1}`}
                      value={photo.caption}
                    />
                  </AdminForm>
                </details>
              )}
            </li>
          ))}
        </ol>
      )}
      <PhotoUpload
        target={{ kind: "project", id: project.id }}
        label="Upload photos"
        about={project.title.en ?? project.slug}
        several
        ready={isStorageReady()}
      />
    </section>
  );
}
