export const USER_INTENTS = {
  GREETING: 'greeting',
  PRODUCT_INFO: 'product_info',
  ACCOUNT_SUPPORT: 'account_support',
  ORDER_MANAGEMENT: 'order_management',
  PAYMENT_BILLING: 'payment_billing',
  TECHNICAL_SUPPORT: 'technical_support',
  CUSTOMER_POLICY: 'customer_policy',
  HUMAN_REQUESTED: 'human_requested',
  LEAD_GENERATION: 'lead_generation',
  OTHER: 'other',
} as const;

export type UserIntent = (typeof USER_INTENTS)[keyof typeof USER_INTENTS];
