/**
 * Notification Service Stub
 * 
 * This file prepares the system for real email and push notifications.
 * When hosting the app, replace the console.logs with actual API calls
 * to services like SendGrid, Resend, or Firebase Cloud Messaging.
 */

export const sendEmailNotification = async (to: string, subject: string, body: string) => {
  // TODO: Implement actual email API call here
  console.log(`[EMAIL SENT to ${to}]\nSubject: ${subject}\nBody:\n${body}`);
  return true;
};

export const sendPushNotification = async (userId: string, title: string, message: string) => {
  // TODO: Implement actual push notification API call here
  console.log(`[PUSH SENT to User ${userId}] Title: ${title} | Message: ${message}`);
  return true;
};

export const notifyOrderStatusChange = (userEmail: string, userId: string, orderId: string, newStatus: string) => {
  const formattedStatus = newStatus.replace('_', ' ').toUpperCase();
  const shortOrderId = orderId.substring(0, 6).toUpperCase();
  
  const subject = `Update on your order #${shortOrderId}`;
  const body = `Hello,\n\nWe wanted to let you know that the status of your order #${shortOrderId} has been updated to: ${formattedStatus}.\n\nPlease log in to your account to view more details and track your shipment.\n\nThank you for choosing srs.resell!`;
  
  sendEmailNotification(userEmail, subject, body);
  sendPushNotification(userId, 'Order Status Updated', `Your order #${shortOrderId} is now ${formattedStatus}.`);
};
