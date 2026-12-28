import Image from "next/image";

// The brand icon for each production stage, by its name in the brand guide. The files are in public/icons.
// Finish and Delivery are the designer's files. Quarry, Block and Slab were cut out of the
// "Graphic Elements" sheet (SinaiRock_Elements_01.pdf), because they have no separate files yet.
const ICONS: Record<string, string> = {
  quarry: "Quarry",
  block: "Block",
  slab: "Slab",
  finish: "Finish",
  delivery: "Delivery",
};

// Two colours of the same icon sit on top of each other: black (Basalt) for a normal tab,
// beige (Reversed) for the dark tab you hover or pick. ".picon" in globals.css swaps them.
export function ProcessIcon({ name }: { name: string }) {
  const file = `/icons/SinaiRock_Icon_${ICONS[name]}`;

  return (
    <span className="picon" aria-hidden="true">
      <Image src={`${file}_Basalt.svg`} alt="" width={96} height={96} />
      <Image src={`${file}_Reversed.svg`} alt="" width={96} height={96} className="rev" />
    </span>
  );
}
