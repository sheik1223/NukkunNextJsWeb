// Result of a payment gateway's return to our callback URL.
//
// Gateways aren't consistent: the result comes as `flag`, `status` or
// `payment_status`, spelled `fail` / `failed` / `cancelled` …, and it is often
// appended as "?flag=fail" to a callback URL that already has a query — so
// `?from="place_order"?flag=fail` reaches Next as `from = '"place_order"?flag=fail'`
// with no `flag` key at all. Read it from the query first, then the raw path.

export type PaymentCallbackFlag = "success" | "fail" | "cancel";

type Query = Record<string, string | string[] | undefined>;

const SUCCESS = ["success", "succeeded", "succeed", "paid", "ok"];
const CANCEL = ["cancel", "cancelled", "canceled"];
const FAIL = ["fail", "failed", "failure", "error", "declined", "unpaid"];

const RESULT_KEYS = ["flag", "status", "payment_status"] as const;
const RESULT_IN_TEXT = /[?&]+(?:flag|status|payment_status)=([A-Za-z]+)/i;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export const getPaymentCallbackFlag = (
  query: Query,
  asPath = ""
): PaymentCallbackFlag | null => {
  const fromQuery = RESULT_KEYS.map((key) => first(query[key])).find(Boolean);
  const glued = [asPath, ...Object.values(query).map(first)]
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.match(RESULT_IN_TEXT)?.[1])
    .find(Boolean);
  const raw = (fromQuery ?? glued ?? "").toString().toLowerCase();
  if (SUCCESS.includes(raw)) return "success";
  if (CANCEL.includes(raw)) return "cancel";
  if (FAIL.includes(raw)) return "fail";
  return null;
};

/**
 * The query without the gateway's result, including a result glued onto
 * another value (`from = '"place_order"?flag=fail'` → `'"place_order"'`).
 */
export const withoutPaymentCallbackFlag = (query: Query): Query =>
  Object.fromEntries(
    Object.entries(query)
      .filter(([key]) => !(RESULT_KEYS as readonly string[]).includes(key))
      .map(([key, value]) => [
        key,
        typeof value === "string" ? value.split("?")[0] : value,
      ])
  );
