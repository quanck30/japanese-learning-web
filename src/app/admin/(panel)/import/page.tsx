import { requireAdmin } from "@/lib/auth";
import { ImportForm } from "./ImportForm";

export default async function ImportPage() {
  await requireAdmin();
  return <ImportForm />;
}
