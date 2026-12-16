import { redirect } from "next/navigation";

// The site used to sit behind a preview password. It is public now, so old /preview links go to the shop.
export default function Preview() {
  redirect("/");
}
