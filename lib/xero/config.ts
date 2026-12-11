// Xero app settings. Real Xero by default; point the three URLs at scripts/xero-mock.mjs to test without a Xero account.
export const XERO = {
  clientId: process.env.XERO_CLIENT_ID ?? "",
  clientSecret: process.env.XERO_CLIENT_SECRET ?? "",
  authorizeUrl: process.env.XERO_AUTHORIZE_URL || "https://login.xero.com/identity/connect/authorize",
  identityUrl: process.env.XERO_IDENTITY_URL || "https://identity.xero.com",
  apiUrl: process.env.XERO_API_URL || "https://api.xero.com",
  // Granular scopes (required for Xero apps created after 2 March 2026).
  scopes: [
    "openid", "profile", "email", "offline_access",
    "accounting.contacts", "accounting.invoices", "accounting.payments", "accounting.settings.read", "accounting.reports.aged.read",
  ].join(" "),
};

export const xeroConfigured = () => Boolean(XERO.clientId && XERO.clientSecret);
export const isMock = () => !XERO.apiUrl.startsWith("https://api.xero.com");

/** Where Xero sends staff back after they approve the connection. Must match the app's redirect URI in Xero exactly. */
export const redirectUri = (siteUrl: string) => process.env.XERO_REDIRECT_URI || `${siteUrl}/api/xero/callback`;

export type XeroSettings = {
  auto_sync: boolean;
  sales_account: string;
  shipping_account: string;
  payment_account: string;
  retail_contact: "per_customer" | "single";
  sync_items: boolean;
  vat_type: string;
  invoice_prefix: string;
};

export const DEFAULT_SETTINGS: XeroSettings = {
  auto_sync: true, sales_account: "200", shipping_account: "200", payment_account: "", retail_contact: "per_customer",
  sync_items: true, vat_type: "OUTPUT2", invoice_prefix: "SS-",
};
