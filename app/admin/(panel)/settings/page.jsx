import SettingsForm from '@/components/admin/SettingsForm';
import { requireAdminPage } from '@/lib/auth';
import { getSettings } from '@/lib/data';

export default async function Page() {
  await requireAdminPage();
  return <div className="space-y-4"><h1 className="text-4xl text-plum">Store settings</h1><SettingsForm settings={await getSettings()} /></div>;
}
