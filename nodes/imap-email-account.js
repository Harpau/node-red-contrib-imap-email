"use strict";

const { ImapFlow } = require("imapflow");
const { parseNumber, parseBoolean } = require("../lib/imap-utils");
const { formatImapError } = require("../lib/imap-connection");
const { createObservedClient } = require("../lib/imap-rejection");
const { createConnectionChecker } = require("../lib/imap-connection-check");

module.exports = function registerImapEmailAccount(RED) {
  function ImapEmailAccountNode(config) {
    RED.nodes.createNode(this, config);

    this.name = config.name || "";
    this.host = String(config.host || "").trim();
    this.port = parseNumber(config.port, 993, 1, 65535);
    this.secure = parseBoolean(config.secure, true);
    this.allowUnencrypted = parseBoolean(config.allowUnencrypted, false);
    this.tlsRejectUnauthorized = parseBoolean(config.tlsRejectUnauthorized, true);
    this.connectionTimeout = parseNumber(config.connectionTimeout, 30000, 1000, 300000);
    this.greetingTimeout = parseNumber(config.greetingTimeout, 30000, 1000, 300000);
    this.socketTimeout = parseNumber(config.socketTimeout, 300000, 1000, 3600000);
    const check = createConnectionChecker({
      createClient: (options) => this.createClient(options),
      warn: (message) => this.warn(message)
    });
    this.requestConnectionCheck = (callback) => check.subscribe(callback);
    this.on("close", () => check.close());
  }

  ImapEmailAccountNode.prototype.getUsername = function getUsername() {
    return this.credentials && this.credentials.username || "";
  };

  ImapEmailAccountNode.prototype.createClient = function createClient(options = {}) {
    const host = String(options.host !== undefined ? options.host : this.host || "").trim();
    const user = options.user || this.getUsername();
    const accessToken = options.accessToken || this.credentials && this.credentials.accessToken;
    const password = options.password || this.credentials && this.credentials.password;

    if (!host) {
      throw Object.assign(new Error("IMAP host is missing in imap email account configuration"), { code: "IMAP_EMAIL_MISSING_HOST" });
    }

    if (!user) {
      throw Object.assign(new Error("IMAP username is missing in imap email account credentials"), { code: "IMAP_EMAIL_MISSING_USERNAME" });
    }

    const auth = accessToken
      ? { user, accessToken }
      : { user, pass: password || "" };

    if (!accessToken && !auth.pass) {
      throw Object.assign(new Error("IMAP password/access token is missing in imap email account credentials"), { code: "IMAP_EMAIL_MISSING_CREDENTIALS" });
    }

    const secure = options.secure !== undefined ? options.secure : this.secure;

    const createImapClient = (logger) => new ImapFlow({
      host,
      port: options.port || this.port,
      secure,
      // Without implicit TLS the connection starts in cleartext. ImapFlow would
      // otherwise continue unencrypted when the server offers no STARTTLS, which
      // a network attacker can force by removing the capability, and the
      // credentials would follow in cleartext. Require the upgrade unless the
      // account explicitly allows an unencrypted connection.
      ...(!secure && !this.allowUnencrypted ? { doSTARTTLS: true } : {}),
      auth,
      logger,
      ...(options.verifyOnly === true ? { verifyOnly: true, includeMailboxes: false } : {}),
      connectionTimeout: this.connectionTimeout,
      greetingTimeout: this.greetingTimeout,
      socketTimeout: this.socketTimeout,
      tls: {
        rejectUnauthorized: this.tlsRejectUnauthorized
      }
    });
    const client = options.verifyOnly === true ? createImapClient(false) : createObservedClient(createImapClient);

    const ownerNode = options.node || this;
    const context = options.context || "imap email client";
    let checkHandlerFailed = false;

    // ImapFlow is an EventEmitter and may emit an asynchronous 'error' event
    // after the awaited API call has already returned or while another promise is
    // pending. Without an 'error' listener Node.js treats this as an uncaught
    // exception and the Node-RED runtime can exit. Keep this handler deliberately
    // small and non-throwing.
    client.on("error", (err) => {
      const message = options.verifyOnly
        ? "IMAP connection check: connection failed"
        : `${context} IMAP connection error: ${formatImapError(err)}`;

      try {
        if (typeof options.onError === "function") {
          options.onError(err);
        } else if (ownerNode && typeof ownerNode.warn === "function") {
          ownerNode.warn(message);
        }
      } catch (handlerErr) {
        // Never throw from an EventEmitter error handler.
        try {
          if (ownerNode && typeof ownerNode.warn === "function") {
            if (options.verifyOnly) {
              if (!checkHandlerFailed) {
                checkHandlerFailed = true;
                ownerNode.warn("IMAP connection check: error handler failed");
              }
            } else {
              ownerNode.warn(`${context} IMAP error handler failed: ${formatImapError(handlerErr)}`);
            }
          }
        } catch (ignored) {
          // ignore
        }
      }
    });

    return client;
  };

  RED.nodes.registerType("imap-email account", ImapEmailAccountNode, {
    credentials: {
      username: { type: "text" },
      password: { type: "password" },
      accessToken: { type: "password" }
    }
  });
};
