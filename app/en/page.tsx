import { KidsType } from "@/components/KidsType";
import { share } from "@/lib/share";

export const metadata = share("en");

/** The same page, for sharing in English: it opens in English whatever the visitor's own language is. */
export default function EnglishPage() {
  return <KidsType opensIn="en" />;
}
