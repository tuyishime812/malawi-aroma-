import Storefront from "@/components/Storefront";
import { listProducts, getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([listProducts(), getSettings()]);
  return <Storefront products={products} settings={settings} />;
}
