# Stock Availability Checker --- Line-by-Line Explanation

This TypeScript code creates a **stock availability checker** for an
inventory system. It validates the requested product and quantity,
contacts a stock API, and tells you whether enough stock is available.

In simple terms:

> Someone requests 5 units of a product. The code checks whether the SKU
> exists in the stock service and whether at least 5 units are
> available.

## 1. Import Zod

``` typescript
import { z } from "zod";
```

**Purpose:** Zod is a TypeScript/JavaScript validation library.

It checks whether incoming data follows the expected structure and
rules.

For example: - SKU must be text. - Quantity must be a positive whole
number.

## 2. Define the input validation rules

``` typescript
const Input = z.object({
  sku: z.string().min(1),
  quantity: z.number().int().positive(),
});
```

**Purpose:** This defines the expected input.

  Field        Validation         Example
  ------------ ------------------ ----------------
  `sku`        Non-empty string   `"LAPTOP-001"`
  `quantity`   Positive integer   `5`

Examples of invalid input:

``` typescript
{ sku: "", quantity: 5 }
{ sku: "LAPTOP-001", quantity: -2 }
{ sku: "LAPTOP-001", quantity: 2.5 }
{ sku: "LAPTOP-001", quantity: "5" }
```

The purpose is to prevent invalid requests from reaching the stock API.

## 3. Define the function

``` typescript
export async function checkStock(
  raw: unknown,
  apiUrl: string,
): Promise<{ ok: boolean; message: string }>
```

**Purpose:** This creates an asynchronous function named `checkStock`.

It accepts two parameters:

-   `raw`: Incoming data. Its type is `unknown` because the function
    should not trust incoming data.
-   `apiUrl`: The address of the inventory API.

It returns an object with this shape:

``` typescript
{
  ok: boolean,
  message: string
}
```

For example:

``` json
{
  "ok": true,
  "message": "10 on hand"
}
```

## 4. Validate incoming data

``` typescript
const parsed = Input.safeParse(raw);
```

**Purpose:** This checks whether `raw` follows the Zod schema.

Unlike `parse()`, `safeParse()` does not throw an exception when
validation fails.

It returns either:

-   `success: true` with validated data.
-   `success: false` with validation errors.

## 5. Handle invalid input

``` typescript
if (!parsed.success) {
  return {
    ok: false,
    message: "sku and a positive whole quantity are required"
  };
}
```

**Purpose:** If validation fails, the function stops immediately.

It does not contact the inventory API.

## 6. Contact the inventory API

``` typescript
const res = await fetch(
  `${apiUrl}/stock/${encodeURIComponent(parsed.data.sku)}`
);
```

**Purpose:** This sends an HTTP request to the stock service.

For example, if:

``` typescript
apiUrl = "http://localhost:8000"
sku = "LAPTOP-001"
```

The request goes to:

``` text
http://localhost:8000/stock/LAPTOP-001
```

`encodeURIComponent()` safely encodes the SKU for use in a URL.

`await` waits for the API response.

## 7. Handle API errors

``` typescript
if (!res.ok) {
  return {
    ok: false,
    message: `Stock service answered ${res.status}`
  };
}
```

**Purpose:** If the API responds with an unsuccessful HTTP status, the
function returns an error message.

For example:

``` json
{
  "ok": false,
  "message": "Stock service answered 404"
}
```

## 8. Read available stock

``` typescript
const { onHand } = (await res.json()) as { onHand: number };
```

**Purpose:** This reads the API response.

It expects something like:

``` json
{
  "onHand": 10
}
```

Here, `onHand` means the current available inventory quantity.

Note: `as { onHand: number }` is a TypeScript type assertion. It tells
the TypeScript compiler what shape the code expects; it does not
validate the actual JSON at runtime.

## 9. Compare requested quantity against available stock

``` typescript
return {
  ok: onHand >= parsed.data.quantity,
  message: `${onHand} on hand`
};
```

**Purpose:** This is the actual stock-checking logic.

Suppose:

-   Requested quantity = 5
-   Available quantity = 10

Then:

``` typescript
10 >= 5 // true
```

Result:

``` json
{
  "ok": true,
  "message": "10 on hand"
}
```

If the customer requests 15:

``` typescript
10 >= 15 // false
```

Result:

``` json
{
  "ok": false,
  "message": "10 on hand"
}
```

## 10. Complete workflow

1.  **Customer / application:** Requests a SKU and quantity.
2.  **Zod validation:** Checks whether the SKU is a non-empty string and
    the quantity is a positive integer.
3.  **Invalid input:** Returns a validation error without calling the
    API.
4.  **Valid input:** Calls the stock API.
5.  **Inventory API:** Retrieves the current stock quantity (`onHand`).
6.  **Stock comparison:** Checks `onHand >= requested quantity`.
7.  **Sufficient stock:** Returns `ok: true`; the order can proceed to
    the next step.
8.  **Insufficient stock:** Returns `ok: false`; the order should not
    proceed as requested.

## 11. How this relates to an Odoo ERP project

This pattern is useful in an Odoo 19 inventory and sales integration.

For example:

  Component          Responsibility
  ------------------ ---------------------------------------------
  Next.js frontend   Customer places an order
  TypeScript + Zod   Validates SKU and quantity
  FastAPI backend    Provides the stock API
  Odoo 19            Holds inventory records
  `checkStock()`     Checks whether requested stock is available

**Important distinction:** This code checks stock availability; it does
not reserve stock or create a sales order.

For a production ERP integration, also consider:

-   Handling network errors and timeouts.
-   Validating the API response itself.
-   Preventing overselling through server-side reservation or
    transactional stock checks.
-   Ensuring the API URL is trusted.

## 12. Three knowledge-check questions

### Question 1

**What is the primary purpose of Zod in this code?**

-   Connect to Odoo
-   Validate incoming data
-   Calculate inventory value
-   Create sales orders

**Correct answer:** Validate incoming data.

**Why:** Zod validates the SKU and quantity before the API request.

### Question 2

**What does `onHand >= parsed.data.quantity` check?**

-   Whether the SKU exists
-   Whether stock is sufficient
-   Whether the API is online
-   Whether the order is paid

**Correct answer:** Whether stock is sufficient.

**Why:** It compares available inventory against the requested quantity.

### Question 3

**Does `checkStock()` reserve inventory?**

-   Yes
-   No

**Correct answer:** No.

**Why:** It only checks availability. It does not modify or reserve
inventory.

------------------------------------------------------------------------

## Complete original code

``` typescript
import { z } from "zod";

const Input = z.object({
  sku: z.string().min(1),
  quantity: z.number().int().positive(),
});

export async function checkStock(
  raw: unknown,
  apiUrl: string,
): Promise<{ ok: boolean; message: string }> {
  const parsed = Input.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "sku and a positive whole quantity are required" };
  }
  const res = await fetch(`${apiUrl}/stock/${encodeURIComponent(parsed.data.sku)}`);
  if (!res.ok) {
    return { ok: false, message: `Stock service answered ${res.status}` };
  }
  const { onHand } = (await res.json()) as { onHand: number };
  return { ok: onHand >= parsed.data.quantity, message: `${onHand} on hand` };
}
```
