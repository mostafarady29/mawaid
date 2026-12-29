import { listDoctors, listSpecialties } from "@/lib/data";
import { BookingWizard } from "./BookingWizard";

export const dynamic = "force-dynamic";

export const metadata = { title: "احجز موعدك | مواعيد" };

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string; specialty?: string }>;
}) {
  const sp = await searchParams;
  const doctors = listDoctors();
  const specialties = listSpecialties();
  const docId = Number(sp.doctor);
  const initialDoctorId = Number.isInteger(docId) && doctors.some((d) => d.id === docId) ? docId : null;
  const initialSpecialty = specialties.some((s) => s.slug === sp.specialty) ? (sp.specialty as string) : null;

  return (
    <BookingWizard
      doctors={doctors}
      specialties={specialties}
      initialDoctorId={initialDoctorId}
      initialSpecialty={initialSpecialty}
    />
  );
}
