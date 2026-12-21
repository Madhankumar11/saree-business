import WishlistView from '@/components/WishlistView';
import PageTitle from '@/components/PageTitle';
import { getCategories } from '@/lib/data';
export const metadata = { title: 'Wishlist', robots: { index: false } };
export default async function Page() {
  return <PageTitle title="Your Wishlist"><WishlistView categories={await getCategories()} /></PageTitle>;
}
