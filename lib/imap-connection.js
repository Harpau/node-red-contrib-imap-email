"use strict";

const TRANSIENT_CONNECTION_CODES = new Set([
  "ClosedAfterConnectTLS",
  "ClosedAfterConnectText",
  "EADDRNOTAVAIL",
  "EAI_AGAIN",
  "ECONNABORTED",
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTDOWN",
  "EHOSTUNREACH",
  "ENETDOWN",
  "ENETRESET",
  "ENETUNREACH",
  "ENOTFOUND",
  "EPIPE",
  "ETIMEDOUT",
  "NoConnection",
  "SocketTimeout"
]);

const MAX_SERVER_TEXT_LENGTH = 200;
const MAX_STATUS_TEXT_LENGTH = 80;
const SERVER_STATUSES = new Set(["NO", "BAD", "BYE"]);

function cleanServerText(value, maxLength) {
  if (typeof value !== "string") {
    return "";
  }

  // Server text is untrusted: keep it on one line and bounded.
  const text = value.replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ").replace(/\s+/g, " ").trim();
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
}

function serverResponseCode(err) {
  const code = err && err.serverResponseCode;
  return typeof code === "string" && /^[A-Z0-9][A-Z0-9-]{0,39}$/.test(code) ? code : "";
}

// ImapFlow reports a rejected command as "Command failed" and keeps what the
// server said in separate properties. An authentication failure stays a fixed
// category: its server text can carry account or OAuth details.
function describeImapError(err, maxServerText = MAX_SERVER_TEXT_LENGTH) {
  if (!err) {
    return "Unknown IMAP client error";
  }

  const message = err.message || String(err);
  if (err.authenticationFailed) {
    const code = serverResponseCode(err);
    return code ? `Authentication failed (${code})` : "Authentication failed";
  }

  const text = cleanServerText(err.responseText, maxServerText);
  if (!text) {
    return message;
  }

  const status = SERVER_STATUSES.has(err.responseStatus) ? `${err.responseStatus} ` : "";
  return `${message}: ${status}${text}`;
}

function imapStatusText(err) {
  return describeImapError(err, MAX_STATUS_TEXT_LENGTH);
}

// The server's answer as separate, bounded fields for error messages.
function imapErrorDetails(err) {
  const details = {};
  if (!err) {
    return details;
  }

  if (SERVER_STATUSES.has(err.responseStatus)) {
    details.responseStatus = err.responseStatus;
  }
  const code = serverResponseCode(err);
  if (code) {
    details.serverResponseCode = code;
  }
  if (err.authenticationFailed) {
    details.authenticationFailed = true;
    return details;
  }
  const text = cleanServerText(err.responseText, MAX_SERVER_TEXT_LENGTH);
  if (text) {
    details.responseText = text;
  }
  return details;
}

// For node.error(): same Error when there is nothing to add, otherwise an
// Error with the described message that keeps code, stack and cause.
function toDescribedError(err) {
  if (!(err instanceof Error)) {
    return err;
  }

  const description = describeImapError(err);
  if (description === err.message) {
    return err;
  }

  const described = new Error(description, { cause: err });
  if (err.code) {
    described.code = err.code;
  }
  described.stack = err.stack;
  return described;
}

function formatImapError(err) {
  if (!err) {
    return "Unknown IMAP client error";
  }

  const message = describeImapError(err);
  return err.code ? `${message} (${err.code})` : message;
}

function isTransientImapConnectionError(err) {
  if (!err) {
    return false;
  }

  if (err.code && TRANSIENT_CONNECTION_CODES.has(String(err.code))) {
    return true;
  }

  const message = String(err.message || err);
  return /connection not available|unexpected close|socket timeout|read eaddrnotavail|read econnreset|getaddrinfo enotfound/i.test(message);
}

function isClientClosed(client) {
  return !!(client && (
    client.isClosed ||
    client.usable === false ||
    client.state === "logout" ||
    client.state === "LOGOUT" ||
    client.socket && client.socket.destroyed ||
    client.writeSocket && client.writeSocket.destroyed
  ));
}

function safeClose(client) {
  if (!client || typeof client.close !== "function") {
    return { ok: true, skipped: true };
  }

  if (client.isClosed) {
    return { ok: true, skipped: true };
  }

  try {
    client.close();
    return { ok: true, skipped: false };
  } catch (err) {
    return { ok: false, skipped: false, error: err };
  }
}

async function safeLogout(client) {
  if (!client || typeof client.logout !== "function") {
    return { ok: true, skipped: true };
  }

  if (isClientClosed(client)) {
    return { ok: true, skipped: true };
  }

  try {
    await client.logout();
    return { ok: true, skipped: false };
  } catch (err) {
    if (isTransientImapConnectionError(err)) {
      safeClose(client);
    }
    return { ok: false, skipped: false, error: err };
  }
}

module.exports = {
  describeImapError,
  imapStatusText,
  imapErrorDetails,
  toDescribedError,
  formatImapError,
  isTransientImapConnectionError,
  isClientClosed,
  safeClose,
  safeLogout
};
