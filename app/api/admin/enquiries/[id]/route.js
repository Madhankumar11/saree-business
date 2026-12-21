import { route, body, objectId } from '@/lib/api';
import { Enquiry } from '@/lib/models';

export const PATCH = route(async (request, { id }) => {
  await Enquiry.updateOne({ _id: objectId(id) }, { handled: Boolean((await body(request)).handled) });
}, { admin: true });
