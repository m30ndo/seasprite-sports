import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PanelTop } from "lucide-react";
import { AdminTitle } from "@/components/admin-ui";
import { savePageHeader } from "@/app/admin/actions";
import { getPageHeader } from "@/lib/page-headers";
import { headerPages } from "../data";
import { HeaderEditor } from "./header-editor";

export default async function PageHeaderAdmin({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { key } = await params;
  const { saved } = await searchParams;
  const page = (await headerPages()).find((p) => p.key === key);
  if (!page) notFound();
  const h = await getPageHeader(key);
  return (
    <>
      <Link href="/admin/headers" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ocean"><ArrowLeft className="size-4" aria-hidden />All page headers</Link>
      <AdminTitle icon={<PanelTop className="size-6" aria-hidden />} title={page.name} sub={`Page header · ${page.path}`} />
      {saved && <p className="mb-4 rounded-xl bg-kelp/10 px-4 py-3 text-sm font-semibold text-kelp" role="status">Saved. The page shows the new header now.</p>}
      <HeaderEditor key={JSON.stringify(h)} initial={h} defaults={page.defaults} action={savePageHeader.bind(null, key)} viewHref={page.path} />
    </>
  );
}
