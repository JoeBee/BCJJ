/**
 * BCJJ.com — Cloud Function for Contact Form Email Delivery
 * Triggers whenever a new document is created in `bcjj_contact_messages`
 * and sends a cleanly formatted email to joebeyer3@gmail.com via Gmail SMTP.
 */

const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { FieldValue } = require('firebase-admin/firestore');
const nodemailer = require('nodemailer');

initializeApp();

const BCJJ_GMAIL_APP_PASSWORD = defineSecret('BCJJ_GMAIL_APP_PASSWORD');
const RECIPIENT_EMAIL = 'joebeyer3@gmail.com';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

exports.bcjjContactEmail = onDocumentCreated(
  {
    document: 'bcjj_contact_messages/{messageId}',
    region: 'us-central1',
    maxInstances: 3,
    memory: '256MiB',
    timeoutSeconds: 30,
    secrets: [BCJJ_GMAIL_APP_PASSWORD]
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;

    const data = snap.data() || {};
    const senderEmail = String(data.email || '').trim();
    const subject = String(data.subject || 'New Contact Message').trim();
    const tracedSubject = String(data.traced_subject || `[BCJJ.com] ${subject}`).trim();
    const comments = String(data.comments || '').trim();
    const pageUrl = String(data.page_url || 'https://bcjj.com').trim();
    const messageId = event.params.messageId;

    const appPassword = (BCJJ_GMAIL_APP_PASSWORD.value() || '').replace(/\s+/g, '');
    if (!appPassword) {
      logger.error('BCJJ_GMAIL_APP_PASSWORD secret is empty; cannot send email.', { messageId });
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: RECIPIENT_EMAIL,
        pass: appPassword
      }
    });

    const textBody = [
      'New message from the BCJJ.com Contact Form',
      '==========================================',
      `From:    ${senderEmail}`,
      `Subject: ${subject}`,
      `Page:    ${pageUrl}`,
      `Doc ID:  ${messageId}`,
      '',
      'Comments:',
      comments
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
        <div style="background: #071121; color: #f0f5ff; padding: 18px 24px; border-radius: 12px 12px 0 0;">
          <div style="font-size: 12px; letter-spacing: 0.16em; color: #e0b36a; font-weight: 700;">BCJJ.COM // CONTACT FORM</div>
          <h2 style="margin: 6px 0 0; font-size: 20px;">${escapeHtml(subject)}</h2>
        </div>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-top: none; padding: 20px 24px; border-radius: 0 0 12px 12px;">
          <p style="margin: 0 0 8px;"><strong>From:</strong> <a href="mailto:${escapeHtml(senderEmail)}">${escapeHtml(senderEmail)}</a></p>
          <p style="margin: 0 0 16px;"><strong>Page:</strong> <a href="${escapeHtml(pageUrl)}">${escapeHtml(pageUrl)}</a></p>
          <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; white-space: pre-wrap; line-height: 1.55;">${escapeHtml(comments)}</div>
          <p style="margin: 16px 0 0; font-size: 12px; color: #64748b;">
            Hit Reply to respond directly to ${escapeHtml(senderEmail)}. Stored in Firestore <code>bcjj_contact_messages/${escapeHtml(messageId)}</code>.
          </p>
        </div>
      </div>
    `;

    try {
      await transporter.sendMail({
        from: `"BCJJ.com Portal" <${RECIPIENT_EMAIL}>`,
        to: RECIPIENT_EMAIL,
        replyTo: senderEmail,
        subject: tracedSubject,
        text: textBody,
        html: htmlBody
      });

      await snap.ref.update({
        email_status: 'sent',
        emailed_at: FieldValue.serverTimestamp()
      });

      logger.info('BCJJ.com contact email sent successfully.', { messageId, senderEmail });
    } catch (err) {
      logger.error('Failed to send BCJJ.com contact email.', { messageId, error: err.message });
      await snap.ref.update({
        email_status: 'error',
        email_error: String(err.message || 'Unknown error').slice(0, 300)
      });
      throw err;
    }
  }
);
