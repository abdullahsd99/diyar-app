export type ScreenName =
  | 'region'
  | 'home'
  | 'portfolio'
  | 'sub'
  | 'create'
  | 'waiting'
  | 'chat'
  | 'quote'
  | 'payment'
  | 'tracking'
  | 'rating'
  | 'warranty'
  | 'requests'
  | 'account';

export interface SubcategoryDTO {
  name: string;
  description: string;
  imageUrl: string;
}

export interface CategoryDTO {
  key: string;
  name: string;
  tag: string;
  description: string;
  imageUrl: string;
  subcategories: SubcategoryDTO[];
}

export interface MeDTO {
  id: string;
  name: string;
  phone: string;
  district: string;
  region: string;
}

export interface PublicSupplierDTO {
  id: string;
  name: string;
  rating: number;
  completedOrders: number;
  portfolioImages: string[];
}

export interface QuotationDTO {
  totalPrice: number;
  executionDurationDays: number;
  depositAmount: number;
  remainingAmount: number;
  warrantyMonths: number;
  scopeOfWork: string;
  workshopNotes: string;
  status: 'pending' | 'approved';
}

export interface PaymentDTO {
  type: 'deposit' | 'final';
  amount: number;
  status: 'pending' | 'paid';
}

export interface WarrantyDTO {
  warrantyNo: string;
  status: 'open' | 'closed';
}

export type RequestStatus =
  | 'new'
  | 'assigned'
  | 'chat_opened'
  | 'awaiting_quote'
  | 'awaiting_approval'
  | 'awaiting_deposit'
  | 'in_progress'
  | 'ready_for_delivery'
  | 'awaiting_final_payment'
  | 'delivered'
  | 'under_warranty'
  | 'closed';

export interface RequestDTO {
  id: string;
  requestNo: string;
  status: RequestStatus;
  statusLabel: string;
  statusIndex: number;
  statusOrder: { status: RequestStatus; label: string }[];
  category: { key: string; name: string; imageUrl: string } | null;
  subcategory: { name: string; imageUrl: string } | null;
  description: string;
  photos: string[];
  district: string | null;
  measurements: string | null;
  needsSiteVisit: boolean;
  preferredContactTime: string | null;
  supplier: PublicSupplierDTO | null;
  quotation: QuotationDTO | null;
  payments: PaymentDTO[];
  deliveryCode: string | null;
  warranty: WarrantyDTO | null;
  createdAt: string;
  updatedAt: string;
}

export type MessageSender = 'customer' | 'supplier' | 'admin' | 'system';
export type MessageType = 'text' | 'image' | 'quote' | 'warn' | 'system';

export interface MessageDTO {
  id: string;
  request_id: string;
  sender_type: MessageSender;
  sender_label: string;
  type: MessageType;
  body: string | null;
  image_url: string | null;
  quotation_id: string | null;
  created_at: string;
}

export type StarKey = 'quality' | 'timeliness' | 'communication' | 'matchAccuracy';
