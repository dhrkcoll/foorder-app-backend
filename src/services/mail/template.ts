import type { Order } from "../../generated/prisma/client.js";

export const createOrderEmailTemplate = (order: Order): string => {
  return `<html lang="ru">
    <body>
      <div>
        <h2 className="text-yellow-400">Новый заказ №${order.id}</h2>
        <p>
          <strong>Полное имя:</strong> ${order.fullName}
        </p>
        <p>
          <strong>Email:</strong> ${order.email}
        </p>
        <p>
          <strong>Телефон:</strong> ${order.phone}
        </p>
        <p>
          <strong>Адрес:</strong> ${order.address}
        </p>
        <p>
          <strong>Комментарий:</strong> ${order.comments || "— "}
        </p>
        <p>
          <strong>Сумма:</strong> ${order.totalPrice} ₽
        </p>
        <p>
          <strong>Статус:</strong> ${order.status}
        </p>
      </div>
    </body>
  </html>`;
};
