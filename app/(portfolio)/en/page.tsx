import { HomePage, pageMetadata } from "@/components/folio/pages";

export const metadata = pageMetadata("en", { fr: "/", en: "/en" });

export default function Page() {
  return <HomePage locale="en" />;
}
