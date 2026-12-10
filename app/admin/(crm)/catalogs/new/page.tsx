import { PageTitle } from "@/components/ui";
import { CatalogForm } from "../catalog-form";
import { catalogFormData } from "../data";
export default async function NewCatalog() {
  const d = await catalogFormData();
  return <><PageTitle eyebrow="Catalogues" title="New catalogue" /><CatalogForm {...d} brandIds={new Set()} productIds={new Set()} /></>;
}
