import { useQuery } from "@tanstack/react-query";

interface Price {
  id: string;
  unit_amount: number;
  currency: string;
  recurring: { interval: string } | null;
  active: boolean;
}

interface Product {
  id: string;
  name: string;
  description: string;
  active: boolean;
  prices: Price[];
}

export function useProducts() {
  return useQuery<{ data: Product[] }>({
    queryKey: ["/api/stripe/products"],
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function formatPrice(unitAmount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(unitAmount / 100);
}
