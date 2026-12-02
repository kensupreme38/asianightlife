export const WHATSAPP_PHONE = "6585918191";
export const WHATSAPP_DISPLAY = "+65 8591 8191";
export const WHATSAPP_URL = "https://wa.me/6585918191";
export const TELEGRAM_URL = "https://t.me/asianightlifeanl";
export const TELEGRAM_HANDLE = "@asianightlifeanl";
export const SITE_URL = "https://asianightlife.sg";

export function whatsappMessageUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export function telegramMessageUrl(message: string): string {
  return `https://t.me/asianightlifeanl?text=${encodeURIComponent(message)}`;
}
