import { AdminTitle } from "@/components/admin-ui";
import { BookOpenText } from "lucide-react";
import { CatalogForm } from "../catalog-form";
import { catalogFormData } from "../data";
export default async function NewCatalog() {
  const d = await catalogFormData();
  return <><AdminTitle icon={<BookOpenText className="size-6" aria-hidden />} sub="Catalogues" title="New catalogue" /><CatalogForm {...d} brandIds={new Set()} productIds={new Set()} /></>;
}
