import { getContentBlocks } from "@/lib/content";
import { photoUrl } from "@/lib/photos";

// The photos of the website's own pages. Each has a file in public/img. One that is uploaded in
// the dashboard takes its place (ContentBlock.imageId, under the same key).

export type SitePhoto = {
  key: string;
  file: string;
  label: string;
  width: number; // how wide a photo should be to look sharp everywhere it shows
};

export const SITE_PHOTO_GROUPS: { title: string; photos: SitePhoto[] }[] = [
  {
    title: "Home page: banner",
    photos: [
      { key: "home.hero.quarry.image", file: "/img/hero-quarry.webp", label: "Slide 1", width: 2560 },
      { key: "home.hero.team.image", file: "/img/hero-team.webp", label: "Slide 2", width: 2560 },
      {
        key: "home.hero.courtyard.image",
        file: "/img/hero-courtyard.webp",
        label: "Slide 3",
        width: 2560,
      },
    ],
  },
  {
    title: "Home page: story and process",
    photos: [
      { key: "home.story.image", file: "/img/story-blocks.webp", label: "Our story", width: 1600 },
      { key: "process.quarry.image", file: "/img/wwd-quarry.webp", label: "Process: quarry", width: 1600 },
      { key: "process.block.image", file: "/img/story-blocks.webp", label: "Process: block", width: 1600 },
      { key: "process.slab.image", file: "/img/wwd-cutting.webp", label: "Process: slab", width: 1600 },
      { key: "process.finish.image", file: "/img/hand.webp", label: "Process: finish", width: 1600 },
      { key: "process.delivery.image", file: "/img/wwd-export.webp", label: "Process: delivery", width: 1600 },
    ],
  },
  {
    title: "About page",
    photos: [
      { key: "about.cover.image", file: "/img/hero-team.webp", label: "Cover", width: 2560 },
      { key: "about.story.image", file: "/img/hand.webp", label: "Our story", width: 1600 },
      { key: "about.quarrying.image", file: "/img/wwd-quarry.webp", label: "What we do: quarrying", width: 1600 },
      { key: "about.cutting.image", file: "/img/wwd-cutting.webp", label: "What we do: cutting", width: 1600 },
      { key: "about.export.image", file: "/img/wwd-export.webp", label: "What we do: export", width: 1600 },
      { key: "about.clients.image", file: "/img/interior-hall.webp", label: "Who we work with", width: 1600 },
    ],
  },
];

const SITE_PHOTOS = SITE_PHOTO_GROUPS.flatMap((group) => group.photos);

export const findSitePhoto = (key: string) => SITE_PHOTOS.find((photo) => photo.key === key);

// A function that gives the address of a photo by its key, such as "home.story.image".
export async function getSitePhotos() {
  const blocks = await getContentBlocks();
  return (key: string): string => {
    const uploaded = blocks.find((block) => block.key === key)?.image;
    return uploaded ? photoUrl(uploaded.key) : (findSitePhoto(key)?.file ?? "");
  };
}
