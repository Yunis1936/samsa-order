import { createServer } from "node:http";

const port = 8788;
const mockKey = "samsa-local-only";
const productNames = {
  "chicken-cheese": "Самса курица + сыр",
  beef: "Самса говядина",
};
let receivedOrders = 0;

const server = createServer(async (request, response) => {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  if (request.method === "GET" && request.url === "/health") {
    return response.end(JSON.stringify({ receivedOrders }));
  }
  if (request.method !== "POST" || request.url !== "/orders") {
    response.statusCode = 404;
    return response.end(JSON.stringify({ ok: false }));
  }

  try {
    let body = "";
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 8192) {
        response.statusCode = 413;
        return response.end(JSON.stringify({ ok: false }));
      }
    }

    const order = JSON.parse(body);
    const validItems = Array.isArray(order?.items) && order.items.length > 0 &&
      order.items.every(item => Object.hasOwn(productNames, item?.id) &&
        Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 30);
    const validNames = [order?.customerName, order?.lastName]
      .every(value => typeof value === "string" && value.trim().length > 0);
    const validDelivery = ["Самовывоз", "Доставка"].includes(order?.delivery);
    if (order?.secret !== mockKey || !validItems || !validNames || !validDelivery) {
      return response.end(JSON.stringify({ ok: false }));
    }

    receivedOrders += 1;
    const items = order.items.map(item => `${productNames[item.id]} × ${item.quantity}`);
    console.log(`Тестовый заказ №${receivedOrders} | ${items.join(", ")} | ${order.delivery}`);
    return response.end(JSON.stringify({ ok: true }));
  } catch {
    response.statusCode = 400;
    return response.end(JSON.stringify({ ok: false }));
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Локальная заглушка заказов подключена на http://127.0.0.1:${port}/orders`);
});
