import { HomePage, pageMetadata } from "@/components/folio/pages";

// Set on the page, not in the root layout: the Viktra pages keep their own previews.
export const metadata = pageMetadata("fr", { fr: "/", en: "/en" });

export default function Page() {
  return <HomePage locale="fr" />;
}
