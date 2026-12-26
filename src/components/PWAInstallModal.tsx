import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallModalTrigger: React.FC<{ variant?: 'compact' | 'card' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handlePrimary = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'card' ? (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#111827]">تثبيت التطبيق على هاتفك كـ تطبيق مستقل</h3>
            <p className="text-sm text-[#4B5563]">
              يمكنك إضافة «نطق» مباشرة على شاشة أندرويد أو آيفون ويعمل بملء الشاشة وحتى دون إنترنت للكلمات المحفوظة.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrimary}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Smartphone className="w-4 h-4" />
            <span>{isInstallable ? 'تثبيت الآن' : 'طريقة التثبيت'}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handlePrimary}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E4E7EC] bg-white text-xs font-medium text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="تثبيت التطبيق على الجوال"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">تثبيت</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">تثبيت «نطق» على هاتفك</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#374151] list-decimal list-inside leading-relaxed">
                <li>افتح هذا الرابط في متصفح Safari.</li>
                <li>اضغط على أيقونة المشاركة (Share) أسفل الشاشة.</li>
                <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong> (Add to Home Screen).</li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-[#374151] leading-relaxed">
                <p>
                  هذه النسخة تعمل كتطبيق ويب تقدمي (PWA) قابل للتثبيت مباشرة على أندرويد بنفس تجربة التطبيقات دون الحاجة لملف APK خارجي:
                </p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>افتح رابط التطبيق في متصفح Google Chrome على هاتفك.</li>
                  <li>اضغط على القائمة (⋮) في أعلى المتصفح.</li>
                  <li>اختر <strong>تثبيت التطبيق</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.</li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#0D9488] transition-colors cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
