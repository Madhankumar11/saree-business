import CartView from '@/components/CartView';
import PageTitle from '@/components/PageTitle';
export const metadata = { title: 'Shopping Cart', robots: { index: false } };
export default function Page() {
  return <PageTitle title="Shopping Cart"><CartView /></PageTitle>;
}
