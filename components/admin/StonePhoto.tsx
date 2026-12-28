import { removeStonePhoto } from "@/app/admin/photos/actions";
import type { StoneDetails } from "@/lib/admin/stones";
import { isStorageReady } from "@/lib/storage";
import { ActionButton } from "./ActionButton";
import { PhotoFrame, PhotoSize, StorageHint } from "./photo-parts";
import { PhotoUpload } from "./PhotoUpload";

const GOOD_WIDTH = 1600;

export function StonePhoto({ stone }: { stone: StoneDetails }) {
  const name = stone.name.en ?? stone.slug;

  return (
    <section className="admin-box">
      <h2>Photo</h2>
      <StorageHint />
      <div className="admin-photo">
        <PhotoFrame src={stone.image} />
        <div>
          {stone.photo ? (
            <PhotoSize photo={stone.photo} width={GOOD_WIDTH} />
          ) : (
            <p className="admin-hint">
              This is the picture that came with the site. Upload a photo at least {GOOD_WIDTH} pixels
              wide.
            </p>
          )}
          <div className="admin-form-end">
            <PhotoUpload
              target={{ kind: "stone", id: stone.id }}
              label={stone.photo ? "Replace" : "Upload a photo"}
              about={name}
              ready={isStorageReady()}
            />
            {stone.photo && (
              <ActionButton
                action={removeStonePhoto.bind(null, stone.id)}
                about={`Remove the photo of ${name}`}
              >
                Remove
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
