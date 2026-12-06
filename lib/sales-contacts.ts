export const salesContacts = ["0566874411", "0557511167", "0558279992"] as const;
export const primarySalesPhone = salesContacts[0];

export function normalizeSalesPhone(phone: string) {
  const digits = phone.trim().replace(/[^0-9]/g, "").replace(/^00/, "");
  if (/^05\d{8}$/.test(digits)) return "966" + digits.slice(1);
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : "";
}

export function salesWhatsAppUrl(phone: string, message: string) {
  const number = normalizeSalesPhone(phone);
  return number ? "https://wa.me/" + number + "?text=" + encodeURIComponent(message) : "";
}
