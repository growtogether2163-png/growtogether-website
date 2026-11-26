/**
 * =========================================================
 *  GROW TOGETHER — Website lead form backend (Google Apps Script)
 *  For every enquiry submitted on the website, this script:
 *    1. Saves it as a new row in your Google Sheet ("Leads" tab)
 *    2. Emails you the full details
 *    3. Sends you a WhatsApp message (free, via CallMeBot)
 *    4. Emails the customer a "thank you" reply (optional)
 *
 *  Setup steps are in README.md → "Step 2".
 *  IMPORTANT: paste your CallMeBot API key ONLY inside the Apps Script
 *  editor. Do not commit your real key to GitHub.
 * =========================================================
 */

const SETTINGS = {
  NOTIFY_EMAIL: 'growtogether2163@gmail.com', // where lead emails go (add more with commas)
  WHATSAPP_PHONE: '+917016592217',            // your WhatsApp number with country code
  CALLMEBOT_APIKEY: 'PASTE_YOUR_CALLMEBOT_KEY', // from the CallMeBot WhatsApp message
  SHEET_NAME: 'Leads',
  SEND_AUTO_REPLY: true,                       // email a thank-you to the customer
  BUSINESS_NAME: 'Grow Together',
  WEBSITE: 'https://www.growtogethers.com'
};

const FIELDS = ['name', 'phone', 'email', 'business', 'service', 'budget', 'message', 'page'];

/** Receives the form submission from the website. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = (e && e.parameter) || {};

    // Basic checks so random bots can't fill your sheet
    const lead = {};
    FIELDS.forEach(f => lead[f] = clean_(p[f]));
    if (!lead.name || !lead.phone || !lead.email) {
      return json_({ result: 'error', error: 'Missing required fields' });
    }

    lead.time = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a');

    saveToSheet_(lead);

    // Notifications run independently — if one fails the others still go out.
    try { sendOwnerEmail_(lead); } catch (err) { console.error('Owner email failed: ' + err); }
    try { sendWhatsApp_(lead); } catch (err) { console.error('WhatsApp failed: ' + err); }
    if (SETTINGS.SEND_AUTO_REPLY) {
      try { sendAutoReply_(lead); } catch (err) { console.error('Auto-reply failed: ' + err); }
    }

    return json_({ result: 'success' });
  } catch (err) {
    console.error(err);
    return json_({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Opening the Web app URL in a browser shows this — handy to check it is live. */
function doGet() {
  return ContentService.createTextOutput('Grow Together form backend is running ✅');
}

/* ---------------- Helpers ---------------- */

function saveToSheet_(lead) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SETTINGS.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SETTINGS.SHEET_NAME);
    sheet.appendRow(['Date & Time', 'Name', 'Phone', 'Email', 'Business', 'Service', 'Budget', 'Message', 'Page', 'Status']);
    sheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#0A1A3F').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([lead.time, lead.name, "'" + lead.phone, lead.email, lead.business,
                   lead.service, lead.budget, lead.message, lead.page, 'New']);
}

function sendOwnerEmail_(lead) {
  const waDigits = lead.phone.replace(/\D/g, '');
  const waLink = 'https://wa.me/' + (waDigits.length === 10 ? '91' + waDigits : waDigits);
  const rows = [
    ['Name', lead.name], ['Phone', lead.phone], ['Email', lead.email],
    ['Business', lead.business || '—'], ['Service', lead.service],
    ['Budget', lead.budget || '—'], ['Message', lead.message || '—'], ['Received', lead.time]
  ].map(r => '<tr><td style="padding:10px 14px;background:#F4F7FD;font-weight:600;color:#0A1A3F;width:120px">' +
             r[0] + '</td><td style="padding:10px 14px;border-bottom:1px solid #E3E8F4">' +
             esc_(r[1]).replace(/\n/g, '<br>') + '</td></tr>').join('');

  const html =
    '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #E3E8F4;border-radius:12px;overflow:hidden">' +
      '<div style="background:linear-gradient(100deg,#0B4DFF,#19D3F3);padding:20px 24px;color:#fff">' +
        '<div style="font-size:13px;letter-spacing:2px;text-transform:uppercase;opacity:.9">New website enquiry</div>' +
        '<div style="font-size:22px;font-weight:bold;margin-top:4px">' + esc_(lead.name) + ' — ' + esc_(lead.service) + '</div>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px;color:#333">' + rows + '</table>' +
      '<div style="padding:20px 24px">' +
        '<a href="tel:' + esc_(lead.phone) + '" style="background:#0B4DFF;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;margin-right:8px">📞 Call</a>' +
        '<a href="' + waLink + '" style="background:#25D366;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;margin-right:8px">💬 WhatsApp</a>' +
        '<a href="mailto:' + esc_(lead.email) + '" style="background:#0A1A3F;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">✉️ Email</a>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: SETTINGS.NOTIFY_EMAIL,
    subject: '🔔 New Lead: ' + lead.name + ' — ' + lead.service,
    htmlBody: html,
    replyTo: lead.email,
    name: SETTINGS.BUSINESS_NAME + ' Website'
  });
}

function sendWhatsApp_(lead) {
  if (!SETTINGS.CALLMEBOT_APIKEY || SETTINGS.CALLMEBOT_APIKEY.indexOf('PASTE') === 0) return;
  const text =
    '🔔 *New Website Lead*\n\n' +
    '*Name:* ' + lead.name + '\n' +
    '*Phone:* ' + lead.phone + '\n' +
    '*Email:* ' + lead.email + '\n' +
    (lead.business ? '*Business:* ' + lead.business + '\n' : '') +
    '*Service:* ' + lead.service + '\n' +
    (lead.budget ? '*Budget:* ' + lead.budget + '\n' : '') +
    (lead.message ? '*Message:* ' + lead.message.substring(0, 500) + '\n' : '') +
    '\n🕒 ' + lead.time;

  const url = 'https://api.callmebot.com/whatsapp.php' +
    '?phone=' + encodeURIComponent(SETTINGS.WHATSAPP_PHONE) +
    '&text=' + encodeURIComponent(text) +
    '&apikey=' + encodeURIComponent(SETTINGS.CALLMEBOT_APIKEY);
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  console.log('CallMeBot: ' + res.getResponseCode() + ' ' + res.getContentText().substring(0, 200));
}

function sendAutoReply_(lead) {
  const html =
    '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#333;line-height:1.6">' +
      '<h2 style="color:#0A1A3F;margin-bottom:4px">Thank you, ' + esc_(lead.name) + '!</h2>' +
      '<p>We have received your enquiry for <strong>' + esc_(lead.service) + '</strong>. ' +
      'Our team will contact you within one working day.</p>' +
      '<p>Need a faster reply? WhatsApp or call us on <a href="https://wa.me/917016592217">+91 70165 92217</a>.</p>' +
      '<p style="margin-top:28px">Warm regards,<br><strong>Team Grow Together</strong><br>' +
      '<span style="color:#6B7594;font-size:13px">Digital Marketing Agency · Ahmedabad<br>' +
      '<a href="' + SETTINGS.WEBSITE + '">' + SETTINGS.WEBSITE.replace('https://', '') + '</a></span></p>' +
    '</div>';
  MailApp.sendEmail({
    to: lead.email,
    subject: 'We received your enquiry — ' + SETTINGS.BUSINESS_NAME,
    htmlBody: html,
    replyTo: SETTINGS.NOTIFY_EMAIL.split(',')[0].trim(),
    name: SETTINGS.BUSINESS_NAME
  });
}

function clean_(v) { return String(v || '').trim().substring(0, 2000); }
function esc_(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * RUN THIS ONCE from the editor (select "testSetup" → Run).
 * It asks for permissions and sends you a test email + WhatsApp + sheet row.
 */
function testSetup() {
  doPost({ parameter: {
    name: 'Test Lead', phone: '9876543210', email: SETTINGS.NOTIFY_EMAIL.split(',')[0].trim(),
    business: 'Test Business', service: 'Website Development', budget: '₹10,000 – ₹25,000',
    message: 'This is a test from the setup. If you got this email and WhatsApp, everything works!',
    page: 'test'
  }});
}
