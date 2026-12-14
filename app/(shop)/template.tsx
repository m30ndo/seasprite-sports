import { PageFade } from "@/components/motion";

/** Re-mounts on every navigation inside the shop, so each page fades in. */
export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  return <PageFade>{children}</PageFade>;
}
