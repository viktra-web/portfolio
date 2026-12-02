import { ContactPage, pageMetadata } from "@/components/folio/pages";
import { FOLIO, PATHS } from "@/lib/folio";

export const metadata = pageMetadata(
  "fr",
  { fr: PATHS.contact("fr"), en: PATHS.contact("en") },
  FOLIO.fr.ui.contact
);

export default function Page() {
  return <ContactPage locale="fr" />;
}
