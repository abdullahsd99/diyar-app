import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';
import type { RequestStatus } from '../types';

export default function TrackingScreen({
  requestNo,
  curStatus,
  curThumb,
  subLabel,
  statusOrder,
  si,
  needReady,
  needFinal,
  needCode,
  remaining,
  deliveryCode,
  deliveryEntered,
  codeError,
  onBack,
  onChat,
  onStartFinal,
  onDeliveryChange,
  onConfirmDelivery,
}: {
  requestNo: string;
  curStatus: string;
  curThumb: string;
  subLabel: string;
  statusOrder: { status: RequestStatus; label: string }[];
  si: number;
  needReady: boolean;
  needFinal: boolean;
  needCode: boolean;
  remaining: string;
  deliveryCode: string | null;
  deliveryEntered: string;
  codeError: boolean;
  onBack: () => void;
  onChat: () => void;
  onStartFinal: () => void;
  onDeliveryChange: (v: string) => void;
  onConfirmDelivery: () => void;
}) {
  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`تتبّع الطلب · ${requestNo}`} title={curStatus} />
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 20px' }}>
        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 18, padding: 14, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <img src={curThumb} alt="" style={{ width: 48, height: 48, borderRadius: 13, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 900 }}>المختص المعيَّن</div>
            <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>{subLabel}</div>
          </div>
          <button onClick={onChat} style={{ border: `1px solid ${colors.borderStrong}`, background: colors.cream, color: colors.textBrown, fontFamily: 'inherit', fontSize: 12, fontWeight: 800, padding: '9px 13px', borderRadius: 999, cursor: 'pointer' }}>
            المحادثة
          </button>
        </div>

        <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 20, padding: '18px 18px 6px', marginBottom: 16 }}>
          {statusOrder.map((s, i) => {
            const done = i < si;
            const active = i === si;
            return (
              <div key={s.status} style={{ display: 'flex', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      flexShrink: 0,
                      marginTop: 3,
                      background: done ? colors.green : active ? colors.accent : '#e0d6c4',
                      boxShadow: active ? '0 0 0 4px rgba(176,122,74,.18)' : 'none',
                    }}
                  />
                  {i < statusOrder.length - 1 && <div style={{ width: 2, flex: 1, background: done ? colors.green : colors.borderAlt, margin: '2px 0' }} />}
                </div>
                <div style={{ fontSize: 14.5, fontWeight: active ? 800 : 600, color: i <= si ? colors.textDark : colors.textFainter, paddingBottom: 14 }}>{s.label}</div>
              </div>
            );
          })}
        </div>

        {needReady && (
          <div style={{ background: colors.creamAlt, borderRadius: 16, padding: 15, textAlign: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 13, color: '#7a6c56', lineHeight: 1.7 }}>العمل قيد التنفيذ الآن. سيُعلمك المختص هنا فور اكتمال العمل والاستعداد للتسليم.</div>
          </div>
        )}
        {needFinal && (
          <div style={{ background: colors.card, border: '1px solid #d9c9ab', borderRadius: 16, padding: 16, marginBottom: 12 }}>
            <div style={{ fontSize: 14.5, fontWeight: 900, marginBottom: 5 }}>العمل جاهز للتسليم</div>
            <div style={{ fontSize: 12.5, color: colors.textMuted, lineHeight: 1.7, marginBottom: 13 }}>ادفع المبلغ المتبقي {remaining} ر.س لإتمام التسليم واستلام كود الاستلام.</div>
            <button
              onClick={onStartFinal}
              style={{ width: '100%', background: colors.accent, color: '#fff', border: 'none', borderRadius: 13, padding: 14, fontFamily: 'inherit', fontWeight: 900, fontSize: 14.5, cursor: 'pointer' }}
            >
              دفع المبلغ المتبقي
            </button>
          </div>
        )}
        {needCode && (
          <div style={{ background: colors.textDark, color: colors.cream, borderRadius: 18, padding: 18, marginBottom: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 12.5, color: '#c8a882', fontWeight: 700, marginBottom: 6 }}>كود الاستلام الخاص بك</div>
            <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 10, fontFamily: 'ui-monospace,monospace' }}>{deliveryCode}</div>
            <div style={{ fontSize: 11.5, color: '#b8a68b', marginTop: 8, lineHeight: 1.7 }}>أعطِ هذا الكود للمختص عند الاستلام. لا يمكن إغلاق الطلب إلا بإدخال الكود.</div>
            <div style={{ background: 'rgba(247,241,232,.08)', borderRadius: 12, padding: 12, marginTop: 14 }}>
              <div style={{ fontSize: 11, color: '#c8b79f', marginBottom: 8, textAlign: 'right' }}>أدخل الكود عند تسليم المختص للعمل:</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={deliveryEntered}
                  onChange={(e) => onDeliveryChange(e.target.value)}
                  placeholder="أدخل الكود"
                  style={{ flex: 1, border: '1px solid rgba(200,168,130,.4)', background: 'rgba(247,241,232,.06)', borderRadius: 11, padding: 11, fontFamily: 'ui-monospace,monospace', fontSize: 15, color: colors.cream, textAlign: 'center', outline: 'none' }}
                />
                <button
                  onClick={onConfirmDelivery}
                  style={{ background: colors.accent, color: '#fff', border: 'none', borderRadius: 11, padding: '0 18px', fontFamily: 'inherit', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}
                >
                  تأكيد
                </button>
              </div>
              {codeError && <div style={{ fontSize: 11, color: '#e8a48c', marginTop: 8 }}>الكود غير صحيح</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
