import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { getAdmin } from '@/lib/auth';

export default async function Page() {
  if (await getAdmin()) redirect('/admin');
  return <main className="grid min-h-dvh place-items-center bg-cream p-4"><LoginForm /></main>;
}
