import { createHmac, timingSafeEqual } from "crypto";

/**
 * eSewa ePay v2 integration helpers.
 *
 * Source of truth: https://developer.esewa.com.np/pages/Epay
 *
 * - Payment initiation: browser POST form to ESEWA_PAYMENT_URL.
 * - Signature: Base64(HMAC-SHA256(`total_amount=...,transaction_uuid=...,product_code=...`, secret)).
 * - Success/failure callbacks: GET redirect with `?data=<base64 JSON>`.
 * - Verification: server-to-server GET to ESEWA_STATUS_URL; only `COMPLETE` counts as paid.
 */

export const SIGNED_FIELD_NAMES = "total_amount,transaction_uuid,product_code";

export interface EsewaConfig {
  productCode: string;
  secretKey: string;
  paymentUrl: string;
  statusUrl: string;
}

export class EsewaConfigError extends Error {}

export function getEsewaConfig(): EsewaConfig {
  const {
    ESEWA_PRODUCT_CODE,
    ESEWA_SECRET_KEY,
    ESEWA_PAYMENT_URL,
    ESEWA_STATUS_URL,
  } = process.env;

  const missing = [
    ["ESEWA_PRODUCT_CODE", ESEWA_PRODUCT_CODE],
    ["ESEWA_SECRET_KEY", ESEWA_SECRET_KEY],
    ["ESEWA_PAYMENT_URL", ESEWA_PAYMENT_URL],
    ["ESEWA_STATUS_URL", ESEWA_STATUS_URL],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    throw new EsewaConfigError(
      `eSewa is not configured. Missing environment variables: ${missing.join(", ")}.`
    );
  }

  return {
    productCode: ESEWA_PRODUCT_CODE as string,
    secretKey: ESEWA_SECRET_KEY as string,
    paymentUrl: ESEWA_PAYMENT_URL as string,
    statusUrl: ESEWA_STATUS_URL as string,
  };
}

/** Format amounts exactly the way they will be submitted to eSewa (no exponent notation). */
export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount)) throw new Error("Invalid amount");
  const rounded = Math.round(amount * 100) / 100;
  return rounded.toFixed(2).replace(/\.00$/, "");
}

/** Base64(HMAC-SHA256(message, secret)) — the algorithm required by eSewa ePay v2. */
export function generateEsewaSignature(
  message: string,
  secretKey: string
): string {
  return createHmac("sha256", secretKey).update(message).digest("base64");
}

/** Build the signing string for the payment request fields, in eSewa's required order. */
export function buildRequestSigningString(
  totalAmount: string,
  transactionUuid: string,
  productCode: string
): string {
  return `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
}

export interface EsewaFormParams {
  amount: string;
  tax_amount: string;
  total_amount: string;
  transaction_uuid: string;
  product_code: string;
  product_service_charge: string;
  product_delivery_charge: string;
  success_url: string;
  failure_url: string;
  signed_field_names: string;
  signature: string;
}

/**
 * Build every field posted to the eSewa form. The signature is generated over the
 * exact string values contained in this object, so what is signed is what is sent.
 */
export function buildEsewaFormParams(input: {
  amount: number;
  deliveryCharge: number;
  taxAmount?: number;
  transactionUuid: string;
  successUrl: string;
  failureUrl: string;
}): EsewaFormParams {
  const config = getEsewaConfig();
  const taxAmount = input.taxAmount ?? 0;

  const params: EsewaFormParams = {
    amount: formatAmount(input.amount),
    tax_amount: formatAmount(taxAmount),
    total_amount: formatAmount(
      input.amount + taxAmount + input.deliveryCharge
    ),
    transaction_uuid: input.transactionUuid,
    product_code: config.productCode,
    product_service_charge: "0",
    product_delivery_charge: formatAmount(input.deliveryCharge),
    success_url: input.successUrl,
    failure_url: input.failureUrl,
    signed_field_names: SIGNED_FIELD_NAMES,
    signature: "",
  };

  const signingString = buildRequestSigningString(
    params.total_amount,
    params.transaction_uuid,
    params.product_code
  );
  params.signature = generateEsewaSignature(signingString, config.secretKey);
  return params;
}

export interface EsewaCallbackPayload {
  transaction_code?: string;
  status?: string;
  total_amount: number | string;
  transaction_uuid: string;
  product_code: string;
  signed_field_names: string;
  signature: string;
  [key: string]: unknown;
}

/** Extract a field's ORIGINAL literal from the raw JSON text so numbers like 1000.0 survive. */
function extractRawField(rawJson: string, field: string): string | null {
  const pattern = new RegExp(
    `"${field}"\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?|true|false|null)`
  );
  const match = rawJson.match(pattern);
  if (!match) return null;
  const token = match[1];
  if (token.startsWith('"')) {
    try {
      const parsed = JSON.parse(token) as unknown;
      return typeof parsed === "string" ? parsed : null;
    } catch {
      return null;
    }
  }
  return token;
}

/**
 * Verify the signature of an eSewa redirect callback (?data=<base64 JSON>).
 * Rebuilds the signing message following the `signed_field_names` order eSewa used,
 * reading raw literals from the decoded JSON so numeric formatting is preserved.
 */
export function verifyEsewaCallbackSignature(
  rawJson: string,
  payload: EsewaCallbackPayload
): boolean {
  const config = getEsewaConfig();

  if (
    !payload.signed_field_names ||
    typeof payload.signed_field_names !== "string" ||
    typeof payload.signature !== "string"
  ) {
    return false;
  }

  const fields = payload.signed_field_names.split(",");
  const parts: string[] = [];
  for (const field of fields) {
    const raw = extractRawField(rawJson, field.trim());
    if (raw === null) return false;
    parts.push(`${field.trim()}=${raw}`);
  }
  const message = parts.join(",");

  const expected = generateEsewaSignature(message, config.secretKey);

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(payload.signature, "utf8");
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** Decode + structurally validate the `data` query parameter eSewa appends to redirects. */
export function parseEsewaCallbackData(
  data: string
): { payload: EsewaCallbackPayload; rawJson: string } | null {
  if (typeof data !== "string" || data.length === 0 || data.length > 8192) {
    return null;
  }
  let rawJson: string;
  try {
    rawJson = Buffer.from(data, "base64").toString("utf8");
  } catch {
    return null;
  }
  if (!rawJson.startsWith("{") || rawJson.length > 16384) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;

  const payload = parsed as EsewaCallbackPayload;
  if (typeof payload.transaction_uuid !== "string") return null;
  if (typeof payload.product_code !== "string") return null;
  const total = payload.total_amount;
  if (typeof total !== "number" && typeof total !== "string") return null;

  return { payload, rawJson };
}

export type EsewaTransactionStatus =
  | "PENDING"
  | "COMPLETE"
  | "FULL_REFUND"
  | "PARTIAL_REFUND"
  | "AMBIGUOUS"
  | "NOT_FOUND"
  | "CANCELED"
  | "UNKNOWN";

export interface EsewaStatusResult {
  ok: boolean; // false => could not reach/parse eSewa (do NOT treat as failure of payment)
  status: EsewaTransactionStatus;
  totalAmount: number | null;
  referenceId: string | null;
  productCode: string | null;
}

/** Server-to-server transaction verification against eSewa's official status endpoint. */
export async function checkEsewaTransactionStatus(input: {
  totalAmount: string;
  transactionUuid: string;
}): Promise<EsewaStatusResult> {
  const config = getEsewaConfig();

  const url = new URL(config.statusUrl);
  url.searchParams.set("product_code", config.productCode);
  url.searchParams.set("total_amount", input.totalAmount);
  url.searchParams.set("transaction_uuid", input.transactionUuid);

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      console.error(
        `[ESEWA] Status check HTTP ${response.status} from ${url.origin}${url.pathname}`
      );
      return {
        ok: false,
        status: "UNKNOWN",
        totalAmount: null,
        referenceId: null,
        productCode: null,
      };
    }

    const data = (await response.json()) as Record<string, unknown>;
    console.log("[ESEWA] Verification response received");

    const rawStatus =
      typeof data.status === "string" ? data.status.toUpperCase() : "UNKNOWN";
    const knownStatuses: EsewaTransactionStatus[] = [
      "PENDING",
      "COMPLETE",
      "FULL_REFUND",
      "PARTIAL_REFUND",
      "AMBIGUOUS",
      "NOT_FOUND",
      "CANCELED",
    ];
    const status = knownStatuses.includes(rawStatus as EsewaTransactionStatus)
      ? (rawStatus as EsewaTransactionStatus)
      : "UNKNOWN";

    return {
      ok: true,
      status,
      totalAmount:
        typeof data.total_amount === "number"
          ? data.total_amount
          : typeof data.total_amount === "string"
            ? Number.parseFloat(data.total_amount)
            : null,
      referenceId:
        typeof data.ref_id === "string" && data.ref_id.length > 0
          ? data.ref_id
          : null,
      productCode:
        typeof data.product_code === "string" ? data.product_code : null,
    };
  } catch (error) {
    console.error(
      "[ESEWA] Status check failed:",
      error instanceof Error ? error.message : error
    );
    return {
      ok: false,
      status: "UNKNOWN",
      totalAmount: null,
      referenceId: null,
      productCode: null,
    };
  }
}

const DEBUG_ENABLED = process.env.NODE_ENV !== "production";

/** Development-only debug output. Never prints the secret key. */
export function logEsewaPaymentRequest(input: {
  formAction: string;
  params: EsewaFormParams;
  successUrl: string;
  failureUrl: string;
}): void {
  if (!DEBUG_ENABLED) return;
  const p = input.params;
  console.log(
    [
      "ESEWA PAYMENT DEBUG",
      "-------------------",
      `Product Code: ${p.product_code}`,
      `Transaction UUID: ${p.transaction_uuid}`,
      `Amount: ${p.amount}`,
      `Total Amount: ${p.total_amount}`,
      `Delivery Charge: ${p.product_delivery_charge}`,
      `Signed Fields: ${p.signed_field_names}`,
      `Signing String: ${buildRequestSigningString(p.total_amount, p.transaction_uuid, p.product_code)}`,
      `Signature: ${p.signature}`,
      `Payment URL: ${input.formAction}`,
      `Success URL: ${input.successUrl}`,
      `Failure URL: ${input.failureUrl}`,
    ].join("\n")
  );
}
