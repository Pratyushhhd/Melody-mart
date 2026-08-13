import Link from "next/link";
import { Headphones, Shield, Truck } from "lucide-react";
import Hero from "@/components/home/Hero";
import ProductCard from "@/components/layout/ProductCard";
import { getProducts } from "@/lib/products-db";

export const dynamic = "force-dynamic";

const features = [
  {
    icon: Truck,
    title: "Nationwide Delivery",
    description: "Fast shipping across Kathmandu Valley and major cities.",
  },
  {
    icon: Shield,
    title: "Genuine Products",
    description: "Authorized dealer for top global music brands.",
  },
  {
    icon: Headphones,
    title: "Expert Support",
    description: "Get help choosing the right gear for your sound.",
  },
];

export default async function Home() {
  const products = await getProducts();
  const featured = products.slice(0, 4);

  return (
    <div className="hero-gradient">
      <Hero />

      <section className="container mx-auto px-4 pb-12">
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="glass-panel p-6">
              <feature.icon className="mb-3 h-8 w-8 text-purple-400" />
              <h2 className="text-lg font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 pb-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">Featured Gear</h2>
            <p className="mt-2 text-zinc-400">
              Hand-picked instruments for every musician.
            </p>
          </div>
          <Link
            href="/shop"
            className="hidden text-sm font-medium text-purple-400 hover:text-purple-300 sm:block"
          >
            View all products
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
