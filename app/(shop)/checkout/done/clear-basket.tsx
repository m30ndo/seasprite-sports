"use client";
import { useEffect } from "react";
import { useCart } from "@/components/cart";
export function ClearBasket() {
  const { clear, ready } = useCart();
  useEffect(() => { if (ready) clear(); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
