import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <Shell user={{ name: user.name, email: user.email, role: user.role }}>{children}</Shell>;
}
