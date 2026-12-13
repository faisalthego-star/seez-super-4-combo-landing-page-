const ORDER_SHEET = "SEEZ Orders";
const SETTINGS_SHEET = "SEEZ Settings";
const ORDER_HEADERS = [
  "Order ID",
  "Created At",
  "Name",
  "Phone",
  "Address",
  "Product",
  "Price",
  "Quantity",
  "Payment",
  "Delivery",
];
const PUBLIC_SETTING_KEYS = [
  "productName",
  "headline",
  "description",
  "price",
  "buttonLabel",
  "productImageUrl",
  "whatsappNumber",
];

function doPost(event) {
  try {
    const body = JSON.parse(event.postData.contents || "{}");
    if (!isAuthorized_(body.token)) {
      return json_({ error: "Unauthorized" });
    }

    switch (body.action) {
      case "createOrder":
        return createOrder_(body.order);
      case "publicSettings":
        return json_({ settings: readPublicSettings_() });
      case "adminData":
        return json_(readAdminData_());
      case "saveSettings":
        return saveSettings_(body);
      default:
        return json_({ error: "Unsupported action" });
    }
  } catch (error) {
    console.error(error);
    return json_({ error: "Request could not be processed" });
  }
}

function isAuthorized_(providedToken) {
  const expectedToken = PropertiesService.getScriptProperties()
    .getProperty("WEBHOOK_TOKEN");
  return Boolean(expectedToken && providedToken &&
    String(providedToken) === expectedToken);
}

function spreadsheet_() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheetId = properties.getProperty("SPREADSHEET_ID");
  if (spreadsheetId) return SpreadsheetApp.openById(spreadsheetId);

  const activeSpreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!activeSpreadsheet) throw new Error("Set SPREADSHEET_ID in Script Properties");
  return activeSpreadsheet;
}

function ordersSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(ORDER_SHEET);
  if (!sheet) sheet = spreadsheet.insertSheet(ORDER_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(ORDER_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function settingsSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(SETTINGS_SHEET);
  if (!sheet) sheet = spreadsheet.insertSheet(SETTINGS_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Key", "Value"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function createOrder_(order) {
  if (!order || !String(order.name || "").trim() ||
      !/^01\d{9}$/.test(String(order.phone || "")) ||
      !String(order.address || "").trim()) {
    return json_({ error: "Invalid order details" });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const orderNumber = "SZ-" +
      Utilities.formatDate(new Date(), "Asia/Dhaka", "yyyyMMdd") +
      "-" + Utilities.getUuid().slice(0, 6).toUpperCase();
    ordersSheet_().appendRow([
      orderNumber,
      new Date(),
      safeCell_(order.name),
      safeCell_(order.phone),
      safeCell_(order.address),
      safeCell_(order.product),
      Number(order.price) || 0,
      Number(order.quantity) || 1,
      safeCell_(order.payment),
      safeCell_(order.delivery),
    ]);
    return json_({ success: true, orderNumber: orderNumber });
  } finally {
    lock.releaseLock();
  }
}

function safeCell_(value) {
  const text = String(value || "").trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function readOrders_() {
  const sheet = ordersSheet_();
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).reverse().map(function(row) {
    const order = {};
    headers.forEach(function(header, index) {
      const key = header === "Order ID" ? "orderNumber" :
        header === "Created At" ? "createdAt" :
        header.charAt(0).toLowerCase() + header.slice(1);
      const value = row[index];
      order[key] = value instanceof Date ? value.toISOString() : value;
    });
    return order;
  });
}

function readSettings_() {
  const sheet = settingsSheet_();
  const values = sheet.getDataRange().getValues();
  const result = {};
  values.slice(1).forEach(function(row) {
    if (row[0]) result[String(row[0])] = row[1];
  });
  return result;
}

function readPublicSettings_() {
  const stored = readSettings_();
  const settings = {};
  PUBLIC_SETTING_KEYS.forEach(function(key) {
    if (stored[key] !== undefined && stored[key] !== "") settings[key] = stored[key];
  });
  return settings;
}

function readAdminData_() {
  const stored = readSettings_();
  return {
    orders: readOrders_(),
    settings: readPublicSettings_(),
    steadfastApiKeyConfigured: Boolean(stored.steadfastApiKeyCiphertext),
    steadfastSecretKeyConfigured: Boolean(stored.steadfastSecretKeyCiphertext),
  };
}

function saveSettings_(body) {
  const settings = body.settings || {};
  const values = {};
  PUBLIC_SETTING_KEYS.forEach(function(key) {
    if (settings[key] !== undefined) values[key] = settings[key];
  });
  if (body.steadfastApiKeyCiphertext) {
    values.steadfastApiKeyCiphertext = body.steadfastApiKeyCiphertext;
  }
  if (body.steadfastSecretKeyCiphertext) {
    values.steadfastSecretKeyCiphertext = body.steadfastSecretKeyCiphertext;
  }

  const sheet = settingsSheet_();
  const current = readSettings_();
  Object.keys(values).forEach(function(key) { current[key] = values[key]; });
  const rows = [["Key", "Value"]].concat(
    Object.keys(current).sort().map(function(key) { return [key, current[key]]; })
  );
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  sheet.setFrozenRows(1);
  return json_({ success: true });
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
