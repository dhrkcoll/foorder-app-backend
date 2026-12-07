import type { Order } from "../../generated/prisma/client.js";
import { createOrderEmailTemplate } from "./template.js";

export function renderOrderTemplate(order: Order): string {
  if (order.status === "PENDING") {
    const template = createOrderEmailTemplate(order);

    return template;
  }

  return "";
}
