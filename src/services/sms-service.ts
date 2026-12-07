import crypto from "node:crypto";
import { Twilio } from "twilio";

export const smsService = {
  generateCode: (): string => {
    return Math.floor(100000 + crypto.randomInt(900000)).toString();
  },

  async sendCode(phone: string, code: string) {
    if (process.env.TWILIO_SID) {
      const twilio = new Twilio();
      const client = twilio.default(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN,
      );

      const message = await client.messages.create({
        body: `Your verification code is ${code}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });

      return { success: true, message: message.sid };
    }

    return { success: false, message: "TWILIO_SID not set" };
  },
};
