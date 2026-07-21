import Link from "next/link";
import { ArrowRight, Headphones, Shield, Truck } from "lucide-react";
import ProductCard from "@/components/layout/ProductCard";
import { Button } from "@/components/ui/button";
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
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-purple-400">
            Nepal&apos;s Music Destination
          </p>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Play louder. Sound better.
          </h1>
          <p className="mt-6 text-lg text-zinc-400">
            Discover guitars, drums, keyboards, and audio gear curated for
            musicians across Nepal.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/shop">
              <Button size="lg">
                Shop Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" size="lg">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
