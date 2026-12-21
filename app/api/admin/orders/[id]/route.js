import { route, body, objectId, ApiError } from '@/lib/api';
import { Order } from '@/lib/models';
import { ORDER_STATUS } from '@/lib/constants';

export const PATCH = route(async (request, { id }) => {
  const d = await body(request);
  const set = {};
  if (ORDER_STATUS.includes(d.status)) set.status = d.status;
  if (['unpaid', 'paid'].includes(d.paymentStatus)) set.paymentStatus = d.paymentStatus;
  if (d.total !== undefined) {
    // Lets the owner record the agreed amount for price-on-request orders.
    if (!(Number(d.total) >= 0)) throw new ApiError('Enter a valid total.');
    set.total = Number(d.total);
    set.hasUnpriced = false;
  }
  if (!Object.keys(set).length) throw new ApiError('Nothing to change.');
  const r = await Order.updateOne({ _id: objectId(id) }, set);
  if (!r.matchedCount) throw new ApiError('Order not found.', 404);
}, { admin: true });
