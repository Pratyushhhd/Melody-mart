import mongoose, { Schema, Document } from "mongoose";

export interface IOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface IShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  note?: string;
}

export type OrderStatusType =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethodType = "cod" | "esewa";

export type PaymentStatusType = "pending" | "paid" | "failed" | "cancelled";

export interface IOrder extends Document {
  orderId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatusType;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentStatusType;
  transactionUuid?: string;
  productCode?: string;
  referenceId?: string;
  verifiedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, required: true },
  },
  { _id: false }
);

const ShippingAddressSchema = new Schema<IShippingAddress>(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    province: { type: String, required: true },
    note: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    phone: { type: String, required: true },
    items: { type: [OrderItemSchema], required: true },
    shippingAddress: { type: ShippingAddressSchema, required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cod", "esewa"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled"],
      default: "pending",
    },
    transactionUuid: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    productCode: { type: String },
    referenceId: { type: String },
    verifiedAt: { type: Date },
    failureReason: { type: String },
  },
  { timestamps: true }
);

const OrderModel = (() => {
  if (process.env.NODE_ENV === "development" && mongoose.models.Order) {
    // Hot-reload safety: reusing the cached model would silently strip newly
    // added schema fields. Re-register the latest schema on every reload.
    try {
      mongoose.deleteModel("Order");
    } catch {
      // Not registered yet on this connection — nothing to clear.
    }
  }
  return (
    (mongoose.models.Order as mongoose.Model<IOrder>) ??
    mongoose.model<IOrder>("Order", OrderSchema)
  );
})();

export { OrderModel };
export { OrderSchema };
