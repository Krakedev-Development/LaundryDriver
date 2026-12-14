import { type OrderStatus } from "./statuses";
import { type Leg, type FulfillmentPlan, type Handoff } from "./fulfillment";
import {
  type OrderItem,
  type OrderExtra,
  type OrderPricing,
  type PricingModel,
  type PricingStatus,
  type Adjustment,
} from "./pricing";
export interface PickupInfo {
  addressId: string;
  addressTitle: string;
  addressFull: string;
  date: string;
  timeSlot: string;
  notes: string;
  pickedUpAt?: string;
  garmentCountConfirmed?: number;
  evidencePhotoUri?: string;
}
export interface DeliveryInfo {
  addressId: string;
  addressTitle: string;
  addressFull: string;
  date: string;
  timeSlot: string;
  recipientName?: string;
  recipientRelationship?: string;
  deliveredAt?: string;
  deliveryNotes?: string;
  evidencePhotoUri?: string;
}
export interface TimelineEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
  completed: boolean;
}
export interface Order {
  /** Previous intake retained only as history, never as an available method. */
  legacyInbound?: Leg;
  pickupNeedsScheduling?: boolean;
  id: string;
  /** Número correlativo de la solicitud en el servidor (se muestra como SOL-0042). */
  number?: number;
  customerId: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  priority: boolean;
  items: OrderItem[];
  extras: OrderExtra[];
  pricing: OrderPricing;
  promotionCode?: string;
  pickup: PickupInfo;
  delivery: DeliveryInfo;
  facilityName: string;
  facilityLatitude?: number;
  facilityLongitude?: number;
  facilityAddress?: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  assignedDriverVehicle?: string;
  assignedDriverPlate?: string;
  paymentMethod: string;
  paymentStatus: "PAGADO" | "PENDIENTE" | "PENDIENTE_PESO" | "REEMBOLSADO";
  timeline: TimelineEvent[];
  createdAt: string;
  fulfillmentPlan: FulfillmentPlan;
  pricingModel: PricingModel;
  pricingStatus: PricingStatus;
  weightLb?: number;
  weightKg?: number;
  estimatedWeightLb?: number;
  pricePerLb: number;
  handoffs: Handoff[];
  adjustments: Adjustment[];
  canChangeOutboundMethod: boolean;
  version?: number;
  /**
   * Armado solo con el resumen de la lista porque no se pudo leer el detalle (sin señal o el
   * servidor limitó las consultas): no trae dirección, franja, prendas ni cliente.
   */
  detailMissing?: boolean;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Código visible de la solicitud, el mismo que usa la web (SOL-0042). El id interno no se muestra. */
export const orderLabel = (o: Pick<Order, "id" | "number">) =>
  typeof o.number === "number"
    ? `SOL-${String(o.number).padStart(4, "0")}`
    : UUID.test(o.id)
      ? "Solicitud"
      : o.id;

export const money = (n: number) => `$${n.toFixed(2)}`;
export const round = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;
export const garmentCount = (o: Order) =>
  o.items.reduce((sum, i) => sum + i.quantity, 0);
export const canTrack = (o: Order) =>
  ["HEADING_TO_PICKUP", "OUT_FOR_DELIVERY"].includes(o.status);
