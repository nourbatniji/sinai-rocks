import type { CSSProperties, ReactNode } from "react";

// Line icons from the prototype, styled by the ".ico" class in globals.css.
// "flip" mirrors an icon in right-to-left languages (arrows that point forward).
function Icon({
  viewBox,
  flip = false,
  style,
  children,
}: {
  viewBox: string;
  flip?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <svg
      className={flip ? "ico flip" : "ico"}
      viewBox={viewBox}
      style={style}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const ArrowIcon = () => (
  <Icon viewBox="0 0 16 16" flip>
    <path d="M4 12 12 4M5 4h7v7" />
  </Icon>
);

export const ArrowRightIcon = () => (
  <Icon viewBox="0 0 20 20" flip>
    <path d="M2 10h16M12 4l6 6-6 6" />
  </Icon>
);

export const ArrowLeftIcon = () => (
  <Icon viewBox="0 0 20 20" flip>
    <path d="M18 10H2M8 4l-6 6 6 6" />
  </Icon>
);

export const ChevronDownIcon = () => (
  <Icon viewBox="0 0 12 12" style={{ width: 10, height: 10 }}>
    <path d="M2 4l4 4 4-4" />
  </Icon>
);

export const GlobeIcon = () => (
  <Icon viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="6.5" />
    <path d="M1.5 8h13M8 1.5c2 2 2.8 4.2 2.8 6.5S10 12.5 8 14.5M8 1.5C6 3.5 5.2 5.7 5.2 8S6 12.5 8 14.5" />
  </Icon>
);

export const PhoneIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path
      d="M5.6 1.8 3.4 2.4c-.6.2-1 .8-.9 1.4.6 4.6 4.1 8.1 8.7 8.7.6.1 1.2-.3 1.4-.9l.6-2.2-2.8-1.2-1.2 1.2a7 7 0 0 1-3.4-3.4l1.2-1.2z"
      transform="translate(.5 .8)"
    />
  </Icon>
);

export const WhatsAppIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M2.2 13.8l.8-2.8A6.2 6.2 0 1 1 5.1 13z" />
    <path d="M6 5.3c.2-.4.5-.4.7-.4l.5 1.1-.4.6c.4.8 1 1.4 1.8 1.8l.6-.4 1.1.5c0 .3 0 .6-.4.8-.6.4-1.6.2-2.8-.8S5.6 6 6 5.3z" />
  </Icon>
);

export const PinIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z" />
    <circle cx="8" cy="6.5" r="1.8" />
  </Icon>
);

export const MailIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M1.5 3.5h13v9h-13zM2 4l6 5 6-5" />
  </Icon>
);

export const InstagramIcon = () => (
  <Icon viewBox="0 0 16 16">
    <rect x="2" y="2" width="12" height="12" rx="3.5" />
    <circle cx="8" cy="8" r="2.8" />
    <path d="M11.6 4.4h.01" strokeLinecap="round" />
  </Icon>
);

export const LinkedInIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M3.5 6.5v7M7 13.5v-7M7 9.5c0-1.7 1.2-3 2.8-3s2.7 1 2.7 3v4" />
    <path d="M3.5 3.2v.01" strokeLinecap="round" />
  </Icon>
);

export const UpIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M8 14V2M3 7l5-5 5 5" />
  </Icon>
);

export const ChevronRightIcon = () => (
  <Icon viewBox="0 0 8 8" flip>
    <path d="M2 1l3 3-3 3" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon viewBox="0 0 12 12">
    <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon viewBox="0 0 16 16" style={{ width: 16, height: 16 }}>
    <circle cx="7" cy="7" r="5" />
    <path d="m11 11 3.5 3.5" />
  </Icon>
);

export const FilterIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M1 4h14M1 12h14" />
    <circle cx="5" cy="4" r="1.8" fill="var(--marble)" />
    <circle cx="11" cy="12" r="1.8" fill="var(--marble)" />
  </Icon>
);

export const GridIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M1.5 1.5h5v5h-5zM9.5 1.5h5v5h-5zM1.5 9.5h5v5h-5zM9.5 9.5h5v5h-5z" />
  </Icon>
);

export const ListIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M1 3h14M1 8h14M1 13h14" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon viewBox="0 0 12 12">
    <path d="M6 1v10M1 6h10" />
  </Icon>
);

export const CheckIcon = () => (
  <Icon viewBox="0 0 16 16">
    <path d="M2.5 8.5 6 12l7.5-8" />
  </Icon>
);

export const BoxIcon = () => (
  <Icon viewBox="0 0 20 20">
    <path d="M2.5 6.5 10 3l7.5 3.5v8L10 18l-7.5-3.5z" />
    <path d="M2.5 6.5 10 10l7.5-3.5M10 10v8" />
  </Icon>
);
