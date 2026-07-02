import { db } from './index.js';
import { newId } from '../lib/ids.js';
import { CONTACT_BLOCK_MESSAGE, isBlockedMessage } from '../lib/contactFilter.js';

export interface MessageRow {
  id: string;
  request_id: string;
  sender_type: 'customer' | 'supplier' | 'admin' | 'system';
  sender_label: string;
  type: 'text' | 'image' | 'quote' | 'warn' | 'system';
  body: string | null;
  image_url: string | null;
  quotation_id: string | null;
  created_at: string;
}

export function listMessages(requestId: string): MessageRow[] {
  return db
    .prepare('SELECT * FROM messages WHERE request_id = ? ORDER BY created_at ASC')
    .all(requestId) as unknown as MessageRow[];
}

/** Send a message from either party. Runs the contact-block filter first —
 * blocked text never reaches the `messages` table (and therefore never
 * reaches the other party); it's logged to `blocked_attempts` instead and a
 * `warn` system message is returned so the sender sees why. */
export function sendMessage(input: {
  requestId: string;
  senderType: 'customer' | 'supplier' | 'admin';
  senderLabel: string;
  text: string;
}): { blocked: boolean; message: MessageRow } {
  const text = input.text.trim();
  if (isBlockedMessage(text)) {
    db.prepare(
      `INSERT INTO blocked_attempts (id, request_id, sender_type, raw_text) VALUES (?, ?, ?, ?)`,
    ).run(newId('blk'), input.requestId, input.senderType, text);

    const warnId = newId('msg');
    db.prepare(
      `INSERT INTO messages (id, request_id, sender_type, sender_label, type, body)
       VALUES (?, ?, 'system', 'ديار', 'warn', ?)`,
    ).run(warnId, input.requestId, CONTACT_BLOCK_MESSAGE);
    return { blocked: true, message: getMessage(warnId)! };
  }

  const id = newId('msg');
  db.prepare(
    `INSERT INTO messages (id, request_id, sender_type, sender_label, type, body)
     VALUES (?, ?, ?, ?, 'text', ?)`,
  ).run(id, input.requestId, input.senderType, input.senderLabel, text);
  return { blocked: false, message: getMessage(id)! };
}

export function getMessage(id: string): MessageRow | undefined {
  return db.prepare('SELECT * FROM messages WHERE id = ?').get(id) as MessageRow | undefined;
}

export function listBlockedAttempts(requestId: string) {
  return db
    .prepare('SELECT * FROM blocked_attempts WHERE request_id = ? ORDER BY created_at DESC')
    .all(requestId);
}
