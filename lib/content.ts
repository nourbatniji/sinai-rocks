import { cache } from "react";
import { db } from "@/lib/db";
import { PHOTO_KEY } from "@/lib/photos";
import { pickText } from "@/lib/translations";

const digitsOf = (value: string) => value.replace(/\D/g, "");

// All editable texts and page photos (the ContentBlock table is small). cache() makes it one database
// query per page render, however many sections ask for their texts.
export const getContentBlocks = cache(() =>
  db.contentBlock.findMany({ include: { image: PHOTO_KEY } }),
);

// A function that gives an editable text by its key, such as "contact.email".
export async function getTexts(locale: string) {
  const blocks = await getContentBlocks();
  return (key: string) => pickText(blocks.find((block) => block.key === key)?.text, locale);
}

// Company contact details, kept in the ContentBlock table so they can be edited later.
export async function getContactInfo(locale: string) {
  const text = await getTexts(locale);
  const phone = text("contact.phone");
  const whatsapp = text("contact.whatsapp");

  return {
    email: text("contact.email"),
    phone,
    phoneHref: `tel:+${digitsOf(phone)}`,
    whatsapp,
    whatsappHref: `https://wa.me/${digitsOf(whatsapp)}`,
    address: text("contact.address"),
  };
}
