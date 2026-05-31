import { createLogger } from "@/src/common/logger";

const log = createLogger("sms-service");

// Stub for SMS / WhatsApp integration (e.g. Twilio, MessageBird)
export async function sendSmsNotification(phoneNumber: string, message: string) {
  // In production, integrate with Twilio SMS API
  log.info({ phoneNumber, messageLength: message.length, provider: "twilio_mock" }, "[STUB] SMS dispatched successfully");
  return { 
    success: true, 
    stub: true,
    messageSid: `SM${Math.random().toString(36).substring(2, 15).toUpperCase()}`,
    status: 'queued'
  };
}

export async function sendWhatsAppMessage(phoneNumber: string, template: string, variables: any) {
  // In production, integrate with WhatsApp Business API
  log.info({ phoneNumber, template, variables, provider: "whatsapp_mock" }, "[STUB] WhatsApp message dispatched successfully");
  return { 
    success: true, 
    stub: true,
    messageId: `wamid.${Math.random().toString(36).substring(2, 15).toUpperCase()}`,
    status: 'accepted'
  };
}
