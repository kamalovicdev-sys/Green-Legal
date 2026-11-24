// Google Sheets uchun Apps Script namunasi (Extensions → Apps Script).
// 1) Project Settings → Script properties: SECRET = <GOOGLE_SCRIPT_SECRET bilan bir xil qiymat>
// 2) Deploy → New deployment → Web app (Execute as: Me, Access: Anyone) → yangi URL'ni
//    Netlify'da GOOGLE_SCRIPT_URL ga yozing. Eski (ochiq qolgan) deployment'ni o'chiring.
function doPost(e) {
  var data = JSON.parse(e.postData.contents || '{}');
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || data.secret !== secret) {
    return ContentService.createTextOutput('{"ok":false}').setMimeType(ContentService.MimeType.JSON);
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (data.type === 'visit') {
    sheet(ss, 'Visits', ['Vaqt', 'Til', 'Sahifa', 'Manba'])
      .appendRow([new Date(), data.lang, data.page, data.source]);
  } else {
    sheet(ss, 'Leads', ['Vaqt', 'ID', 'Turi', 'Ism', 'Telefon', 'Sana', 'Soat', 'Til', 'Sahifa',
      'gclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'Referrer'])
      .appendRow([new Date(), data.id, data.type, data.name, data.phone, data.date, data.time, data.lang,
        data.page, data.gclid || '', data.utm_source || '', data.utm_medium || '', data.utm_campaign || '',
        data.utm_term || '', data.referrer || '']);
  }
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}

function sheet(ss, name, header) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
  }
  return sh;
}
