import { useState } from 'react';
import { colors } from '../theme';
import ScreenHeader from '../components/ScreenHeader';

const RIYADH_DISTRICTS = ['حي النرجس', 'حي الملقا', 'حي العليا', 'حي اليرموك', 'حي الروضة', 'حي النخيل', 'حي الياسمين'];
const CONTACT_TIMES = ['صباحاً (٩ - ١٢)', 'ظهراً (١٢ - ٤)', 'مساءً (٤ - ٨ م)', 'ليلاً (٨ - ١١ م)'];

const fieldLabel: React.CSSProperties = { fontSize: 13.5, fontWeight: 800, color: colors.textBrown, margin: '0 2px 8px' };
const cardBase: React.CSSProperties = { background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 14, padding: 13, fontFamily: 'inherit', color: colors.textDark, width: '100%' };

export interface CreateRequestForm {
  description: string;
  photos: string[];
  district: string;
  measurements: string;
  needsSiteVisit: boolean;
  preferredContactTime: string;
}

export default function CreateRequestScreen({
  chosenSub,
  onBack,
  onSubmit,
}: {
  chosenSub: string;
  onBack: () => void;
  onSubmit: (form: CreateRequestForm) => void;
}) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState(RIYADH_DISTRICTS[0]);
  const [measurements, setMeasurements] = useState('');
  const [needsVisit, setNeedsVisit] = useState(true);
  const [contactTime, setContactTime] = useState(CONTACT_TIMES[2]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    setSubmitting(true);
    onSubmit({
      description,
      photos,
      district,
      measurements,
      needsSiteVisit: needsVisit,
      preferredContactTime: contactTime,
    });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || !files.length) return;
    const readers = Array.from(files).map(
      (f) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.readAsDataURL(f);
        }),
    );
    Promise.all(readers).then((urls) => setPhotos((p) => [...p, ...urls]));
  };

  return (
    <div style={{ width: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <ScreenHeader onBack={onBack} subtitle={`طلب جديد · ${chosenSub}`} title="تفاصيل الطلب" />
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 24px' }}>
        <div style={fieldLabel}>إرفاق صور العمل المطلوب</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <label
            style={{
              width: 78,
              height: 78,
              borderRadius: 14,
              border: '1.5px dashed #cbbca2',
              background: '#fbf6ee',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.textFaint,
              gap: 3,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 22 }}>＋</span>
            <span style={{ fontSize: 10 }}>إضافة</span>
            <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} style={{ display: 'none' }} />
          </label>
          {photos.map((src, i) => (
            <div key={i} style={{ position: 'relative', width: 78, height: 78 }}>
              <img src={src} alt="" style={{ width: 78, height: 78, borderRadius: 14, objectFit: 'cover' }} />
              <button
                onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                aria-label="إزالة الصورة"
                style={{
                  position: 'absolute',
                  top: -6,
                  left: -6,
                  width: 20,
                  height: 20,
                  borderRadius: 999,
                  background: colors.textDark,
                  color: '#fff',
                  border: 'none',
                  fontSize: 11,
                  cursor: 'pointer',
                  lineHeight: '20px',
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div style={fieldLabel}>وصف الطلب</div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="اكتب وصفاً مختصراً للعمل المطلوب، المقاسات التقريبية، والخامة المفضّلة…"
          rows={3}
          style={{ ...cardBase, fontSize: 13.5, lineHeight: 1.8, marginBottom: 18, minHeight: 74, resize: 'vertical', outline: 'none' }}
        />

        <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
          <div style={{ flex: 1 }}>
            <div style={fieldLabel}>المنطقة</div>
            <div style={{ background: colors.creamAlt, border: `1px solid ${colors.borderStrong}`, borderRadius: 14, padding: 13, fontSize: 14, fontWeight: 700, color: colors.textBrown, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              الرياض<span style={{ fontSize: 11, color: colors.textFaint, fontWeight: 600 }}>ثابت</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={fieldLabel}>الحي</div>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              style={{ ...cardBase, fontSize: 14, appearance: 'none', cursor: 'pointer' }}
            >
              {RIYADH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={fieldLabel}>المقاسات (إن وُجدت)</div>
        <input
          value={measurements}
          onChange={(e) => setMeasurements(e.target.value)}
          placeholder="مثال: ٢٤٠ × ٩٠ سم"
          style={{ ...cardBase, fontSize: 13.5, marginBottom: 18, outline: 'none' }}
        />

        <div style={fieldLabel}>هل تحتاج زيارة منزلية / معاينة موقع؟</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
          <button
            onClick={() => setNeedsVisit(true)}
            style={{
              flex: 1,
              background: needsVisit ? colors.textDark : colors.card,
              color: needsVisit ? colors.cream : colors.textMuted,
              border: needsVisit ? 'none' : `1px solid ${colors.border}`,
              borderRadius: 14,
              padding: 12,
              textAlign: 'center',
              fontSize: 14,
              fontWeight: needsVisit ? 800 : 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            نعم، أحتاج معاينة
          </button>
          <button
            onClick={() => setNeedsVisit(false)}
            style={{
              flex: 1,
              background: !needsVisit ? colors.textDark : colors.card,
              color: !needsVisit ? colors.cream : colors.textMuted,
              border: !needsVisit ? 'none' : `1px solid ${colors.border}`,
              borderRadius: 14,
              padding: 12,
              textAlign: 'center',
              fontSize: 14,
              fontWeight: !needsVisit ? 800 : 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            لا حاجة
          </button>
        </div>

        <div style={fieldLabel}>وقت التواصل المفضّل داخل التطبيق</div>
        <select
          value={contactTime}
          onChange={(e) => setContactTime(e.target.value)}
          style={{ ...cardBase, fontSize: 14, marginBottom: 22, appearance: 'none', cursor: 'pointer' }}
        >
          {CONTACT_TIMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          style={{
            width: '100%',
            background: colors.accent,
            color: '#fff',
            border: 'none',
            borderRadius: 16,
            padding: 16,
            fontFamily: 'inherit',
            fontSize: 16,
            fontWeight: 900,
            cursor: submitting ? 'default' : 'pointer',
            opacity: submitting ? 0.7 : 1,
            boxShadow: '0 12px 28px rgba(176,122,74,.32)',
          }}
        >
          {submitting ? '...جارٍ الإرسال' : 'إرسال الطلب'}
        </button>
        <p style={{ textAlign: 'center', fontSize: 11.5, color: colors.textFaint, margin: '12px 0 0', lineHeight: 1.7 }}>
          سيراجع فريق ديار طلبك ويحوّله لأنسب مختص، وستُفتح محادثة مرتبطة برقم الطلب.
        </p>
      </div>
    </div>
  );
}
