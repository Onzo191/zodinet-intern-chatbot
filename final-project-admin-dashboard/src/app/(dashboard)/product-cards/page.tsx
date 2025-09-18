import { ProductCardList } from "@/components/product-cards";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Cards",
};

export default function ProductCardsPage() {
  return <ProductCardList />;
}
