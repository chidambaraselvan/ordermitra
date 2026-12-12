import { cancelOrder } from "./cancel-order";

test("allows cancellation of an order that has not shipped", async () => {
  const result = await cancelOrder.execute({ orderId: "OM-1041" });

  expect(result.ok).toBe(true);
  if (result.ok) {
    expect(result.order.id).toBe("OM-1041");
  }
});

test("refuses to cancel an order that has already shipped", async () => {
  const result = await cancelOrder.execute({ orderId: "OM-1042" });

  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.reason).toMatch(/shipped/);
  }
});

test("refuses to cancel an order that was already delivered", async () => {
  const result = await cancelOrder.execute({ orderId: "OM-1043" });

  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.reason).toMatch(/delivered/);
  }
});

test("reports a clear reason for an unknown order id", async () => {
  const result = await cancelOrder.execute({ orderId: "OM-9999" });

  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.reason).toBe("No order found with id OM-9999.");
  }
});
