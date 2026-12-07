import { createTransport, type Transporter } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport/index.js";
import type { Order } from "../../generated/prisma/client.js";

const options: SMTPTransport.Options = {
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT ?? "587"),
  secure: false, // true для 465, false для 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
};

class MailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = createTransport(options);
  }

  async sendEmailActivation(email: string, verificationUrl: string) {
    console.log("heee");
    await this.transporter.sendMail({
      from: `"Фурдер" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Подтверждение аккаунта в Фурдер",
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; border-radius: 8px;">
            <h1 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">Добро пожаловать в Фурдер!</h1>
            <p style="font-size: 16px; color: #555;">Для активации аккаунта нажмите на кнопку ниже:</p>

            <!-- Просто вставляем готовую ссылку от Better Auth -->
            <a href="${verificationUrl}" style="display: inline-block; background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 15px 0; text-align: center;">Подтвердить email</a>

            <p style="font-size: 12px; color: #999;">Если кнопка не работает, скопируйте эту ссылку в браузер:<br>
            <a href="${verificationUrl}">${verificationUrl}</a></p>
          </div>
      `,
    });
  }

  async sendEmailOrder(order: Order, template: string) {
    await this.transporter.sendMail({
      from: `"Фурдер" <${process.env.SMTP_USER}>`,
      to: order.email,
      subject: `Заказ #${order.id} от ${order.fullName}`,
      html: `
        ${template}
      `,
    });
  }
}

export default new MailService();
