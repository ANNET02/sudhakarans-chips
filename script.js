const HOURS = {
  open: { hour: 12, minute: 0 },
  close: { hour: 21, minute: 30 },
};

const STORE_TIME_ZONE = "Asia/Kolkata";

const WHATSAPP_PHONE_E164 = "+916238437104";

function pad2(number) {
  return String(number).padStart(2, "0");
}

function formatTime({ hour, minute }) {
  const h12 = ((hour + 11) % 12) + 1;
  const ampm = hour >= 12 ? "PM" : "AM";
  return `${h12}:${pad2(minute)} ${ampm}`;
}

function zonedParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STORE_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    year: "numeric",
    hour12: false,
  }).formatToParts(date);

  const lookup = Object.create(null);
  for (const part of parts) lookup[part.type] = part.value;

  return {
    hour: Number.parseInt(lookup.hour, 10),
    minute: Number.parseInt(lookup.minute, 10),
    year: Number.parseInt(lookup.year, 10),
  };
}

function minutesSinceMidnightZoned(date) {
  const { hour, minute } = zonedParts(date);
  return hour * 60 + minute;
}

function isOpenNow(now = new Date()) {
  const openMinutes = HOURS.open.hour * 60 + HOURS.open.minute;
  const closeMinutes = HOURS.close.hour * 60 + HOURS.close.minute;
  const currentMinutes = minutesSinceMidnightZoned(now);
  return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
}

function nextBatchText(now = new Date()) {
  const current = minutesSinceMidnightZoned(now);
  const openMinutes = HOURS.open.hour * 60 + HOURS.open.minute;
  const closeMinutes = HOURS.close.hour * 60 + HOURS.close.minute;

  if (current < openMinutes) return "Starts at opening time";
  if (current >= closeMinutes) return "Back tomorrow";
  return "Frying in batches today";
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element) element.textContent = text;
}

function buildWhatsAppMessage(formData) {
  const name = (formData.get("name") || "").toString().trim();
  const items = (formData.get("items") || "").toString().trim();
  const time = (formData.get("time") || "").toString().trim();
  const notes = (formData.get("notes") || "").toString().trim();

  const lines = [
    "Hello Sudhakaran's Chips!",
    "",
    `Name: ${name}`,
    `Items: ${items}`,
  ];

  if (time) lines.push(`Pickup time: ${time}`);
  if (notes) lines.push(`Notes: ${notes}`);

  lines.push("", "Please confirm price & pickup.");
  return lines.join("\n");
}

function openWhatsApp(message) {
  const phone = WHATSAPP_PHONE_E164.replace(/[^\d+]/g, "");
  const url = new URL("https://wa.me/" + phone.replace(/^\+/, ""));
  url.searchParams.set("text", message);
  window.open(url.toString(), "_blank", "noopener,noreferrer");
}

function init() {
  const now = new Date();
  const { year } = zonedParts(now);

  setText("open-hours", `${formatTime(HOURS.open)} – ${formatTime(HOURS.close)} (IST)`);
  setText("hours-text", `Every day: ${formatTime(HOURS.open)} – ${formatTime(HOURS.close)} (IST)`);
  setText("year", String(year));

  const open = isOpenNow(now);
  setText("open-now", open ? "Open now" : "Closed now");
  setText("fresh-status", nextBatchText(now));

  const orderForm = document.getElementById("order-form");
  if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(orderForm);
      openWhatsApp(buildWhatsAppMessage(formData));
    });
  }
}

document.addEventListener("DOMContentLoaded", init);
