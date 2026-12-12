import { searchOrders } from "./search-orders";

test("finds every order for a customer", async () => {
  const results = await searchOrders.execute({ customerName: "Mr. Iyer" });

  expect(results).toHaveLength(2);
  expect(results.map((order) => order.id)).toEqual(["OM-1041", "OM-1043"]);
});

test("filters by customer name and status", async () => {
  const results = await searchOrders.execute({
    customerName: "Mr. Iyer",
    status: "packed",
  });

  expect(results).toHaveLength(1);
  expect(results[0].id).toBe("OM-1041");
});

test("returns an empty array when nothing matches", async () => {
  const results = await searchOrders.execute({
    customerName: "Nobody With This Name",
  });

  expect(results).toEqual([]);
  expect(Array.isArray(results)).toBe(true);
});

test("matches customer names without case or surrounding whitespace", async () => {
  const results = await searchOrders.execute({
    customerName: "  priya NAIR  ",
  });

  expect(results).toHaveLength(1);
  expect(results[0].id).toBe("OM-1042");
});
