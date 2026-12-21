import mongoose from 'mongoose';
const { Schema } = mongoose;
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);
const opts = { timestamps: true };

const Image = new Schema({ key: String, width: Number, height: Number }, { _id: false });

export const User = model('User', new Schema({
  email: { type: String, unique: true, lowercase: true, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' },
}, opts));

export const Category = model('Category', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: '', maxlength: 600 },
  banner: Image,
  order: { type: Number, default: 0 },
}, opts));

const productSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 140 },
  slug: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 30 },
  categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
  price: { type: Number, min: 0, default: null },
  discountPrice: { type: Number, min: 0, default: null },
  sortPrice: { type: Number, default: null },
  description: { type: String, default: '', maxlength: 4000 },
  fabric: { type: String, default: '', trim: true },
  colorName: { type: String, default: '', trim: true },
  colors: [String],
  length: { type: String, default: '' },
  blouse: { type: String, default: '' },
  work: { type: String, default: '' },
  design: { type: String, default: '', trim: true },
  occasions: [String],
  availability: { type: String, enum: ['enquire', 'in_stock', 'made_to_order', 'out_of_stock'], default: 'enquire' },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  images: [Image],
}, opts);
productSchema.index({ categories: 1, createdAt: -1 });
productSchema.index({ createdAt: -1, _id: 1 });
productSchema.index({ sortPrice: 1 });
productSchema.index({ colors: 1 });
productSchema.pre('validate', function () {
  if (this.discountPrice != null && (this.price == null || this.discountPrice >= this.price)) {
    this.invalidate('discountPrice', 'Discount price must be lower than the price.');
  }
  this.sortPrice = this.discountPrice ?? this.price ?? null;
});
export const Product = model('Product', productSchema);

export const Order = model('Order', new Schema({
  orderNo: { type: String, unique: true, required: true },
  visitorId: { type: String, index: true },
  customer: { name: String, phone: String, email: String },
  address: { line1: String, line2: String, city: String, state: String, pincode: String },
  notes: String,
  total: { type: Number, default: 0 },
  hasUnpriced: { type: Boolean, default: false },
  status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'], default: 'pending', index: true },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
}, opts));

export const OrderItem = model('OrderItem', new Schema({
  order: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  name: String, code: String, image: Image,
  price: { type: Number, default: null },
  quantity: Number,
}, opts));

export const Cart = model('Cart', new Schema({
  visitorId: { type: String, unique: true },
  items: [{ _id: false, product: { type: Schema.Types.ObjectId, ref: 'Product' }, quantity: Number }],
}, opts));

export const Wishlist = model('Wishlist', new Schema({
  visitorId: { type: String, unique: true },
  products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
}, opts));

export const Enquiry = model('Enquiry', new Schema({
  type: { type: String, enum: ['whatsapp', 'contact', 'newsletter'], required: true },
  name: String, phone: String, email: String, message: String,
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  handled: { type: Boolean, default: false },
}, opts));

export const Setting = model('Setting', new Schema({
  key: { type: String, unique: true, default: 'store' },
  brandName: { type: String, default: 'Nool & Zari' },
  tagline: { type: String, default: 'Heritage · Craft · You' },
  whatsapp: { type: String, default: '' },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  address: { type: String, default: '' },
  instagram: { type: String, default: '' },
  facebook: { type: String, default: '' },
  about: { type: String, default: '' },
  heroImages: [Image],
  galleryImages: [Image],
  testimonials: [{ _id: false, name: String, text: String }],
}, opts));

// Product photos live in MongoDB so hosts without a permanent disk (e.g. Vercel) can serve them.
export const Media = model('Media', new Schema({
  name: { type: String, required: true, unique: true },
  data: { type: Buffer, required: true },
}, opts));
