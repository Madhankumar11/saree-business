import PageTitle from '@/components/PageTitle';
import ContactForm from '@/components/ContactForm';
import { getSettings } from '@/lib/data';

export const metadata = { title: 'Contact Us' };

export default async function Contact() {
  const s = await getSettings();
  const rows = [
    s.whatsapp && ['WhatsApp', `+${s.whatsapp}`, `https://wa.me/${s.whatsapp}`],
    s.phone && ['Phone', s.phone, `tel:${s.phone}`],
    s.email && ['Email', s.email, `mailto:${s.email}`],
    s.address && ['Address', s.address],
  ].filter(Boolean);
  return (
    <PageTitle title="Contact Us">
      <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="text-muted">Questions about a saree, a bulk order or delivery? Send us a message and include the product code if you have one.</p>
          <dl className="mt-6 space-y-4">
            {rows.map(([label, value, href]) => <div key={label}><dt className="eyebrow">{label}</dt><dd className="mt-1">{href ? <a href={href} className="underline">{value}</a> : value}</dd></div>)}
          </dl>
        </div>
        <ContactForm />
      </div>
    </PageTitle>
  );
}
