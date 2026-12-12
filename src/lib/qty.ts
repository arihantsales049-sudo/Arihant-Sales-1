export type Product = { id: string; sku: string; name: string; images: string[]; price: number; moq: number; order_multiple: number; stock: number; gst_rate: number };
export const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
// Same rule the database enforces: qty >= moq and a multiple of order_multiple.
export const minQty = (p: Product) => Math.ceil(p.moq / p.order_multiple) * p.order_multiple;
export const qtyError = (p: Product, q: number) =>
  q > p.stock ? `Only ${p.stock} in stock` : q < p.moq ? `Minimum order is ${p.moq}` : q % p.order_multiple ? `Order in multiples of ${p.order_multiple}` : null;
export const step = (p: Product, q: number, dir: 1 | -1) => Math.max(minQty(p), q + dir * p.order_multiple);
