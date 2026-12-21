import EnquiryToggle from '@/components/admin/EnquiryToggle';
import { requireAdminPage } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Enquiry } from '@/lib/models';

export default async function Page() {
  await requireAdminPage();
  await connectDB();
  const list = await Enquiry.find().sort({ createdAt: -1 }).limit(200).populate('product', 'name code').lean();
  return (
    <div className="space-y-3">
      <h1 className="text-4xl text-plum">Enquiries</h1>
      <p className="text-sm text-muted">Latest 200 contact messages, newsletter sign-ups and WhatsApp button clicks.</p>
      {!list.length && <p className="card text-muted">Nothing yet.</p>}
      {list.map((e) => (
        <article key={String(e._id)} className="card flex flex-wrap items-start justify-between gap-3 !p-3 text-sm">
          <div>
            <p className="eyebrow">{e.type} · {e.createdAt.toLocaleDateString('en-IN')}</p>
            {e.product && <p>{e.product.name} ({e.product.code})</p>}
            <p>{[e.name, e.phone, e.email].filter(Boolean).join(' · ')}</p>
            {e.message && <p className="mt-1 whitespace-pre-line text-muted">{e.message}</p>}
          </div>
          <EnquiryToggle id={String(e._id)} handled={e.handled} />
        </article>
      ))}
    </div>
  );
}
