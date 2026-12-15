import { Currency } from "@/interfaces/Plan";

export enum PlanFeatures {
  IDP_SYNC = "IDP_SYNC",
  DEVICE_APPROVALS = "DEVICE_APPROVALS",
  EDR = "EDR",
  POSTURE_CHECKS = "POSTURE_CHECKS",
  EVENT_STREAMING = "EVENT_STREAMING",
  MSP = "MSP",
  TRAFFIC_EVENTS = "TRAFFIC_EVENTS",
}

export interface Subscription {
  active: boolean;
  plan_tier: PlanTier;
  price_id: string;
  price?: number;
  currency: Currency;
  updated_at: Date;
  remaining_trial?: number; // In seconds
  features?: PlanFeatures[];
  provider?: string;
}

export interface Portal {
  url: string;
}

export interface Checkout {
  url: string;
}

export enum PlanTier {
  UNKNOWN = "",
  FREE = "free",
  TEAM = "team",
  BUSINESS = "business",
  ENTERPRISE = "enterprise",
  TRIAL = "trial",
}
