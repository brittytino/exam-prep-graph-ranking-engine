import { createLogger } from "@/src/common/logger";

const log = createLogger("push-service");

// Stub for Web Push / FCM integration
export async function sendWebPushNotification(userId: string, title: string, body: string, data?: any) {
  // In production, this would query UserDevice for FCM tokens or VAPID subscriptions
  // and send via Firebase Admin SDK or web-push library
  log.info({ userId, title, body, data, provider: "fcm_mock" }, "[STUB] Web Push sent successfully");
  return { 
    success: true, 
    stub: true,
    messageId: `mock-msg-${Date.now()}`,
    timestamp: new Date().toISOString()
  };
}

export async function registerPushToken(userId: string, token: string, deviceType: 'fcm' | 'vapid') {
  log.info({ userId, deviceType, tokenPreview: token.substring(0, 10) + '...' }, "[STUB] Push token registered");
  return { 
    success: true, 
    stub: true,
    registrationId: `mock-reg-${Date.now()}`
  };
}
