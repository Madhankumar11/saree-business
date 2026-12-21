import Nav from '@/components/admin/Nav';
import { requireAdminPage } from '@/lib/auth';

export default async function PanelLayout({ children }) {
  await requireAdminPage();
  return (
    <div className="bg-cream lg:flex">
      <Nav />
      <main className="min-h-dvh min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
