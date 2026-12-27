import type { Metadata } from "next";
import { SoundCheck } from "@/components/SoundCheck";

export const metadata: Metadata = { title: "Provera zvuka", robots: { index: false } };
const Page = () => <SoundCheck />;
export default Page;
