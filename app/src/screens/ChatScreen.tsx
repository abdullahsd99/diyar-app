import { useEffect, useRef, type CSSProperties } from 'react';
import { colors } from '../theme';
import type { MessageDTO } from '../types';

function bubbleStyle(sender: MessageDTO['sender_type']): CSSProperties {
  if (sender === 'customer') {
    return { alignSelf: 'flex-start', background: colors.accent, color: '#fff', borderBottomRightRadius: 6 };
  }
  return { alignSelf: 'flex-end', background: colors.card, color: colors.textDark, border: `1px solid ${colors.border}`, borderBottomLeftRadius: 6 };
}

export default function ChatScreen({
  requestNo,
  curStatus,
  curThumb,
  chat,
  input,
  blocked,
  onBack,
  onTrack,
  onInputChange,
  onSend,
  onDemoBlock,
  onViewQuote,
}: {
  requestNo: string;
  curStatus: string;
  curThumb: string;
  chat: MessageDTO[];
  input: string;
  blocked: boolean;
  onBack: () => void;
  onTrack: () => void;
  onInputChange: (v: string) => void;
  onSend: () => void;
  onDemoBlock: () => void;
  onViewQuote: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [chat.length]);

  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column', background: colors.chatBg }}>
      <div style={{ padding: '20px 16px 12px', background: colors.cream, borderBottom: `1px solid ${colors.creamAlt}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <button onClick={onBack} style={{ width: 36, height: 36, borderRadius: 11, border: `1px solid ${colors.borderAlt}`, background: colors.card, color: colors.textBrown, fontSize: 18, cursor: 'pointer', flexShrink: 0 }}>
            →
          </button>
          <img src={curThumb} alt="" style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 900 }}>المحادثة</div>
            <div style={{ fontSize: 11.5, color: colors.green, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: colors.green, display: 'inline-block' }} />
              داخل التطبيق فقط
            </div>
          </div>
          <button onClick={onTrack} style={{ border: `1px solid ${colors.borderStrong}`, background: colors.card, color: colors.textBrown, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 800, padding: '8px 13px', borderRadius: 999, cursor: 'pointer' }}>
            تتبّع الطلب
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, background: colors.creamAlt, borderRadius: 12, padding: '8px 12px' }}>
          <span style={{ fontSize: 11.5, color: colors.textBrown, fontWeight: 800 }}>
            طلب {requestNo} · {curStatus}
          </span>
          <span style={{ fontSize: 10.5, color: colors.textFaint }}>المشرف يطّلع عند الحاجة</span>
        </div>
      </div>
      <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', padding: '16px 16px 12px' }}>
        {chat.map((m) => {
          const isSys = m.sender_type === 'system' && m.type !== 'warn';
          const isWarn = m.type === 'warn';
          const rowStyle: CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: m.sender_type === 'customer' ? 'flex-start' : 'flex-end' };
          const bubble: CSSProperties = { maxWidth: '82%', padding: '11px 14px', borderRadius: 18, fontSize: 14, lineHeight: 1.75, boxShadow: '0 2px 8px rgba(76,58,30,.05)', ...bubbleStyle(m.sender_type) };
          return (
            <div key={m.id} style={{ width: '100%', marginBottom: 12 }}>
              {isSys && (
                <div style={{ textAlign: 'center' }}>
                  <span style={{ display: 'inline-block', background: colors.creamAlt, color: colors.textMuted, fontSize: 11.5, padding: '7px 13px', borderRadius: 999, lineHeight: 1.7, maxWidth: '92%' }}>
                    {m.body}
                  </span>
                </div>
              )}
              {isWarn && (
                <div style={{ background: colors.warnBg, border: `1px solid ${colors.warnBorder}`, borderRadius: 14, padding: '12px 14px', color: colors.warnText, fontSize: 12.5, lineHeight: 1.85, display: 'flex', gap: 9 }}>
                  <span style={{ fontSize: 16, flexShrink: 0 }}>⚠</span>
                  <span>{m.body}</span>
                </div>
              )}
              {m.type === 'text' && m.sender_type !== 'system' && (
                <div style={rowStyle}>
                  <div style={bubble}>{m.body}</div>
                </div>
              )}
              {m.type === 'image' && (
                <div style={rowStyle}>
                  <div style={bubble}>
                    {m.image_url && <img src={m.image_url} alt="" style={{ width: 196, height: 116, borderRadius: 12, objectFit: 'cover', marginBottom: 7, display: 'block' }} />}
                    {m.body}
                  </div>
                </div>
              )}
              {m.type === 'quote' && (
                <div style={rowStyle}>
                  <div style={{ maxWidth: '88%', background: colors.card, border: '1px solid #d9c9ab', borderRadius: 18, padding: 14, boxShadow: '0 8px 20px rgba(76,58,30,.09)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 9 }}>
                      <span style={{ width: 30, height: 30, borderRadius: 9, background: colors.textDark, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>
                        ر.س
                      </span>
                      <span style={{ fontSize: 14.5, fontWeight: 900 }}>عرض سعر رسمي</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: colors.textMuted, lineHeight: 1.75, marginBottom: 12 }}>{m.body}</div>
                    <button
                      onClick={onViewQuote}
                      style={{ width: '100%', background: colors.accent, color: '#fff', border: 'none', borderRadius: 12, padding: 12, fontFamily: 'inherit', fontWeight: 800, fontSize: 13.5, cursor: 'pointer' }}
                    >
                      عرض السعر واعتماده
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {chat.length === 0 && (
          <div style={{ textAlign: 'center', color: colors.textFaint, fontSize: 12.5, marginTop: 20 }}>لا توجد رسائل بعد</div>
        )}
      </div>
      <div style={{ borderTop: `1px solid ${colors.creamAlt}`, background: colors.cream, padding: '11px 14px calc(14px + env(safe-area-inset-bottom))', flexShrink: 0 }}>
        {blocked && (
          <div style={{ background: colors.warnBg, border: `1px solid ${colors.warnBorder}`, color: colors.warnText, fontSize: 11.5, padding: '8px 11px', borderRadius: 10, marginBottom: 9, lineHeight: 1.6 }}>
            تم حظر الرسالة — الأرقام وروابط التواصل الخارجية ممنوعة داخل المحادثة.
          </div>
        )}
        <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
          <input
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSend();
            }}
            placeholder="اكتب رسالتك…"
            style={{ flex: 1, border: `1px solid ${colors.borderStrong}`, background: colors.card, borderRadius: 999, padding: '12px 16px', fontFamily: 'inherit', fontSize: 14, color: colors.textDark, outline: 'none' }}
          />
          <button onClick={onSend} style={{ width: 46, height: 46, borderRadius: 999, background: colors.textDark, color: '#fff', border: 'none', fontSize: 19, cursor: 'pointer', flexShrink: 0 }}>
            ↑
          </button>
        </div>
        <button
          onClick={onDemoBlock}
          style={{ marginTop: 10, background: 'none', border: '1px dashed #cbbca2', color: colors.textFaint, fontFamily: 'inherit', fontSize: 11.5, fontWeight: 700, padding: '7px 13px', borderRadius: 999, cursor: 'pointer' }}
        >
          تجربة: محاولة إرسال رقم جوال
        </button>
      </div>
    </div>
  );
}
