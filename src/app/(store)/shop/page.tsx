import { Suspense } from "react";
import ShopContent from "./ShopContent";

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-10">
          <p className="text-zinc-400">Loading shop...</p>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
