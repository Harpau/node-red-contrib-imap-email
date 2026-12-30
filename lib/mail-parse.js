"use strict";

// Mail parsing itself. This module loads Mailparser and must only be required
// inside the parser worker (lib/mail-parse-worker.js): message content is
// untrusted input, and parsing it can take unbounded time or memory. The
// Node-RED thread drives the worker through lib/mail-parser-host.js.

const { MailParser } = require("mailparser");

function headersToMailFields(mail) {
  [
    "subject",
    "references",
    "date",
    "to",
    "from",
    "cc",
    "bcc",
    "message-id",
    "in-reply-to",
    "reply-to"
  ].forEach((key) => {
    if (mail.headers && mail.headers.has(key)) {
      mail[key.replace(/-([a-z])/g, (match, chr) => chr.toUpperCase())] = mail.headers.get(key);
    }
  });
}

// The address headers as plain lists of { name, address }. A header can be
// missing, can occur more than once, and can contain groups, whose members are
// listed with the name of their group. An entry without a usable address keeps
// its name and has an empty address.
function addressLists(mail) {
  function append(list, entries, group) {
    for (const entry of entries || []) {
      if (Array.isArray(entry.group)) {
        append(list, entry.group, entry.name);
        continue;
      }
      list.push({
        name: entry.name || "",
        address: entry.address || "",
        ...(group ? { group } : {})
      });
    }
    return list;
  }

  const lists = {};
  for (const key of ["from", "to", "cc", "bcc", "replyTo"]) {
    lists[key] = [].concat(mail[key] || []).reduce((list, header) => append(list, header.value), []);
  }
  return lists;
}

function drainAttachment(data, includeAttachments, done) {
  let settled = false;
  const content = data.content;

  function finish(err, release) {
    if (settled) {
      return;
    }
    settled = true;

    if (release && typeof data.release === "function") {
      data.release();
    }

    done(err);
  }

  if (includeAttachments) {
    const chunks = [];
    let chunkLength = 0;

    content.on("readable", () => {
      let chunk;
      while ((chunk = content.read()) !== null) {
        chunks.push(chunk);
        chunkLength += chunk.length;
      }
    });

    content.once("end", () => {
      data.content = Buffer.concat(chunks, chunkLength);
      finish(null, true);
    });
  } else {
    content.on("readable", () => {
      while (content.read() !== null) {
        // Drain the stream so MailParser can continue without buffering it.
      }
    });

    content.once("end", () => {
      finish(null, true);
    });
  }

  content.once("error", (err) => finish(err, false));
}

function parseMailStream(source, options = {}) {
  return new Promise((resolve, reject) => {
    const includeAttachments = !!options.includeAttachments;
    const mail = includeAttachments ? { attachments: [] } : {};
    const parser = new MailParser({
      skipImageLinks: !includeAttachments,
      skipTextToHtml: true
    });
    let settled = false;
    let reading = false;

    function destroyQuietly(stream, err) {
      try {
        if (stream && typeof stream.destroy === "function" && !stream.destroyed) {
          stream.destroy(err);
        }
      } catch (ignored) {
        // ignore
      }
    }

    function finish(err, value) {
      if (settled) {
        return;
      }
      settled = true;

      if (err) {
        try {
          source.unpipe(parser);
        } catch (ignored) {
          // ignore
        }
        destroyQuietly(source, err);
        destroyQuietly(parser, err);
        reject(err);
      } else {
        resolve(value);
      }
    }

    function readNext() {
      reading = true;

      let data;
      while ((data = parser.read()) !== null) {
        if (data.type === "text") {
          for (const key of Object.keys(data)) {
            if (["text", "html"].includes(key)) {
              mail[key] = data[key];
            }
          }
          continue;
        }

        if (data.type === "attachment") {
          if (includeAttachments) {
            mail.attachments.push(data);
          }
          drainAttachment(data, includeAttachments, (err) => {
            if (err) {
              finish(err);
              return;
            }
            readNext();
          });
          return;
        }
      }

      reading = false;
    }

    parser.on("headers", (headers) => {
      mail.headers = headers;
    });

    parser.on("readable", () => {
      if (!reading) {
        readNext();
      }
    });

    parser.on("error", finish);
    source.on("error", finish);

    parser.once("end", () => {
      headersToMailFields(mail);
      mail.addresses = addressLists(mail);

      function finishParsed(html) {
        if (html) {
          mail.html = html;
        }
        finish(null, mail);
      }

      if (includeAttachments && typeof parser.updateImageLinks === "function") {
        parser.updateImageLinks(
          (attachment, done) => done(false, `data:${attachment.contentType};base64,${attachment.content.toString("base64")}`),
          (err, html) => {
            if (err) {
              finish(err);
              return;
            }
            finishParsed(html);
          }
        );
        return;
      }

      finishParsed();
    });

    source.pipe(parser);
  });
}

module.exports = { parseMailStream };
