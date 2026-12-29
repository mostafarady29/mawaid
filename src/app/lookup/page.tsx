import { LookupClient } from "./LookupClient";

export const metadata = { title: "الاستعلام عن حجز | مواعيد" };

export default async function LookupPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  return <LookupClient initialQuery={(sp.q ?? "").toString().slice(0, 40)} />;
}
