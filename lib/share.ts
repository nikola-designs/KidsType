import type { Metadata } from "next";

const SITE = "https://kids-type.vercel.app";
const WORDS = {
  sr: {
    title: "Kids Type: igračka za kucanje za malu decu",
    description: "Dete pritisne bilo koji taster, a na ekranu iskaču slova, životinje i zvuci. Tvoji fajlovi ostaju na sigurnom.",
    alt: "Laptop sa šarenim slovima, rečju PAS i crtežom psa, dečje ruke na tastaturi", path: "/", locale: "sr_RS"
  },
  en: {
    title: "Kids Type: a typing toy for toddlers",
    description: "They press any key, and letters, animals and sounds pop up on the screen. Your files stay safe.",
    alt: "A laptop with colorful letters, the word DOG and a drawing of a dog, with a toddler's hands on the keyboard", path: "/en", locale: "en_US"
  }
};

/** What a chat or a social network shows when somebody shares the link. */
export const share = (language: "sr" | "en"): Metadata => {
  const { title, description, alt, path, locale } = WORDS[language];
  const image = { url: `/share/${language}.jpg`, width: 1200, height: 630, alt };
  return {
    metadataBase: new URL(SITE), title, description,
    alternates: { canonical: path, languages: { sr: "/", en: "/en" } },
    openGraph: { type: "website", siteName: "Kids Type", url: path, title, description, locale, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] }
  };
};
