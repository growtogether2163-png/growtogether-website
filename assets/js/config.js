/* =========================================================
   SITE SETTINGS — the only file you need to edit.
   ========================================================= */
window.GT_CONFIG = {
  // 1) Google Apps Script "Web app URL" (README → Step 2).
  //    Sends every enquiry to your EMAIL + WHATSAPP + Google Sheet.
  //    Example: "https://script.google.com/macros/s/AKfycb..../exec"
  FORM_ENDPOINT: "https://script.google.com/macros/s/AKfycbyJqS3jd2kYcH351kwi6wobGi-35cn377qSbcRSfNR4O5QKvUo8dyBfM0xC7ktJIPJe/exec",

  // 2) Backup: if FORM_ENDPOINT is empty, enquiries are emailed here
  //    (free FormSubmit.co service — confirm the activation email once).
  FALLBACK_EMAIL: "growtogether2163@gmail.com",

  // 3) Page customers see after they submit the form.
  THANK_YOU_PAGE: "thank-you.html",

  // 4) Map on the Contact page. To show your exact Google Business pin:
  //    Google Maps → open your business → Share → "Embed a map" → Copy HTML
  //    → paste ONLY the link inside src="..." here.
  MAP_EMBED_URL: "",

  // Your WhatsApp number: country code + number, digits only.
  WHATSAPP_NUMBER: "917016592217"
};
