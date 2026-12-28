import type { Metadata } from "next";
import { removeSitePhoto } from "@/app/admin/photos/actions";
import { ActionButton } from "@/components/admin/ActionButton";
import { PageHead } from "@/components/admin/PageHead";
import { PhotoFrame, PhotoSize, StorageHint } from "@/components/admin/photo-parts";
import { PhotoUpload } from "@/components/admin/PhotoUpload";
import { getUploadedSitePhotos } from "@/lib/admin/content";
import { photoUrl } from "@/lib/photos";
import { SITE_PHOTO_GROUPS } from "@/lib/site-photos";
import { isStorageReady } from "@/lib/storage";

export const metadata: Metadata = { title: "Website photos" };

export default async function SitePhotosPage() {
  const uploaded = await getUploadedSitePhotos();
  const ready = isStorageReady();

  return (
    <>
      <PageHead title="Website photos" back={{ href: "/admin/content", label: "Content" }} />
      <StorageHint />
      {SITE_PHOTO_GROUPS.map((group) => (
        <section className="admin-box" key={group.title}>
          <h2>{group.title}</h2>
          <ul className="admin-photos">
            {group.photos.map(({ key, file, label, width }) => {
              const photo = uploaded[key];
              return (
                <li key={key}>
                  <PhotoFrame src={photo ? photoUrl(photo.key) : file} />
                  <strong>{label}</strong>
                  {photo ? (
                    <PhotoSize photo={photo} width={width} />
                  ) : (
                    <p className="admin-hint">Use a photo at least {width} pixels wide.</p>
                  )}
                  <div className="admin-form-end">
                    <PhotoUpload
                      target={{ kind: "site", key }}
                      label="Replace"
                      about={`${group.title}, ${label}`}
                      ready={ready}
                    />
                    {photo && (
                      <ActionButton
                        action={removeSitePhoto.bind(null, key)}
                        about={`Bring back the original photo: ${group.title}, ${label}`}
                      >
                        Use the original
                      </ActionButton>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
