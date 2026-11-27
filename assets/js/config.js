/* =========================================================
   SITE SETTINGS — the only file you need to edit.
   ========================================================= */
window.GT_CONFIG = {
  // 1) Google Apps Script "Web app URL" (README → Step 2).
  //    Sends every enquiry to your EMAIL + WHATSAPP + Google Sheet.
  //    Example: "https://script.google.com/macros/s/AKfycb..../exec"
  FORM_ENDPOINT: "https://script.google.com/macros/s/AKfycbxQ83n8C2j29qraCCcgjCLxJ0p9aP1M7Hr09cX44Hirbt593nKywKJGbv0VeQ6k_Zaj/exec",

  // 2) Backup: if FORM_ENDPOINT is empty, enquiries are emailed here
  //    (free FormSubmit.co service — confirm the activation email once).
  FALLBACK_EMAIL: "growtogether2163@gmail.com",

  // 3) Page customers see after they submit the form.
  THANK_YOU_PAGE: "thank-you.html",

  // 4) Map on the Contact page. To show your exact Google Business pin:
  //    Google Maps → open your business → Share → "Embed a map" → Copy HTML
  //    → paste ONLY the link inside src="..." here.
  MAP_EMBED_URL: "<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3671.719661686431!2d72.67075568012821!3d23.03406322544609!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e873f41d50a21%3A0x872d4134ffe4784e!2sGrow%20Together%20Digital%20Marketing%20Agency!5e0!3m2!1sen!2sin!4v1795682718612!5m2!1sen!2sin" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>",

  // Your WhatsApp number: country code + number, digits only.
  WHATSAPP_NUMBER: "917016592217"
};
