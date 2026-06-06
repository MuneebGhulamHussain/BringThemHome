import React from 'react';
import { AlertTriangle, Mail, ShieldAlert, CheckCircle2, Trash2, UserMinus, Gavel, Scale, Lock, Info } from 'lucide-react';

interface PolicyNoticeViewProps {
  lang: 'en' | 'ur';
}

export const PolicyNoticeView: React.FC<PolicyNoticeViewProps> = ({ lang }) => {
  const isUr = lang === 'ur';

  // Translate specific keys
  const content = {
    en: {
      title: 'Important Notice & Misuse Policy',
      subtitle: 'Guidelines to ensure a safe, authentic, and trust-oriented missing person directory.',
      purposeTitle: 'Core Purpose',
      purposeText: 'This community-led platform is designed to assist in finding missing persons and support public safety during critical moments.',
      verificationTitle: 'Identity Verification Requirement',
      verificationText: 'All citizens are required to verify their identity using a mobile phone number session before creating any alerts or reports.',
      grievanceTitle: 'False Reporting Review Process',
      grievanceText: 'If any user posts false, malicious, or intentionally misleading information about a person, and a formal complaint is received via our official email, the report will be immediately reviewed and verified by coordinators.',
      actionsHeader: 'If the complaint is confirmed as valid after verification, the following actions apply:',
      action1Title: 'Immediate Removal',
      action1Desc: 'The fake or misleading post is permanently deleted from the public feed instantly.',
      action2Title: 'Access Termination',
      action2Desc: 'The user will be restricted or permanently blocked from starting sessions or publishing reports.',
      action3Title: 'Legal Escalation',
      action3Desc: 'Serious or malicious cases of public misinformation will be escalated to relevant cybercrime and local law enforcement authorities.',
      footerGoal: 'This verification and complaint response system is established to maintain public trust, reliability, and the safe accuracy of critical information shared across Pakistan.',
      supportEmail: 'For reporting fake posts, reach out to:',
      officialEmail: 'compliance@bringthemhome.pk'
    },
    ur: {
      title: 'اہم نوٹس اور غلط استعمال کی سخت پالیسی',
      subtitle: 'ایک محفوظ، قابلِ اعتماد، اور تصدیق شدہ پلیٹ فارم کو یقینی بنانے کے لیے رہنما خطوط۔',
      purposeTitle: 'بنیادی مقصد',
      purposeText: 'یہ کمیونٹی پر مبنی پلیٹ فارم لاپتہ افراد کی تلاش میں فوری مدد اور ہنگامی حالات میں عوامی تحفظ فراہم کرنے کے لیے بنایا گیا ہے۔',
      verificationTitle: 'شناخت کی لازمی تصدیق',
      verificationText: 'تمام شہریوں کے لیے لازمی ہے کہ وہ لاپتہ افراد کی کوئی بھی پوسٹ بنانے یا اطلاع دینے سے پہلے اپنے موبائل نمبر کے ذریعے سیشن کی تصدیق کریں۔',
      grievanceTitle: 'غلط یا جعلی رپورٹس کا جائزہ',
      grievanceText: 'اگر کوئی صارف کسی لاپتہ شخص کے بارے میں دانستہ طور پر غلط یا گمراہ کن معلومات پوسٹ کرتا ہے، اور ہمارے آفیشل ای میل کے ذریعے کوئی شکایت موصول ہوتی ہے، تو اس کا فوری جائزہ اور تصدیق کی جائے گی۔',
      actionsHeader: 'تصدیق کے بعد اگر شکایت درست ثابت ہوتی ہے، تو درج ذیل تادیبی کارروائی عمل میں لائی جائے گی:',
      action1Title: 'فوری خاتمہ',
      action1Desc: 'جعلی یا گمراہ کن پوسٹ کو فوری طور پر عوامی فیڈ سے ہمیشہ کے لیے ہٹا دیا جائے گا۔',
      action2Title: 'سیشن پر پابندی',
      action2Desc: 'متعلقہ صارف کے موبائل نمبر پر مستقل پابندی لگا دی جائے گی اور انہیں نیا سیشن شروع کرنے سے روک دیا جائے گا۔',
      action3Title: 'قانونی چارہ جوئی',
      action3Desc: 'عوامی گمراہی اور جعل سازی کے سنگین معاملات کو قانون نافذ کرنے والے متعلقہ اداروں اور سائبر کرائم ونگ کو روانہ کیا جائے گا۔',
      footerGoal: 'یہ سخت نظام پلیٹ فارم پر شیئر کی جانے والی معلومات پر عوام کے پختہ اعتماد، حفاظت اور درستگی کو برقرار رکھنے کے لیے تیار کیا گیا ہے۔',
      supportEmail: 'غلط یا جعلی پوسٹ کی شکایت درج کرانے کے لیے رابطہ کریں:',
      officialEmail: 'compliance@bringthemhome.pk'
    }
  }[lang];

  return (
    <div 
      className="flex flex-col gap-6 font-sans animate-fadeIn" 
      style={{ direction: isUr ? 'rtl' : 'ltr' }}
      id="policy-notice-view-container"
    >
      {/* Top Main Heading Hero card */}
      <div className="bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-transparent border border-amber-500/20 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="p-4 bg-amber-500 text-amber-950 rounded-2xl shrink-0 shadow-lg shadow-amber-500/10 animate-pulse">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              {content.title}
            </h2>
            <p className="text-xs text-neutral-500 font-medium mt-1 leading-relaxed">
              {content.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Main Principles */}
      <div className="grid grid-cols-1 gap-4">
        {/* Purpose */}
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-xs flex gap-4 items-start">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-extrabold text-neutral-800">
              {content.purposeTitle}
            </h3>
            <p className="text-xs text-neutral-600 font-medium leading-relaxed mt-1">
              {content.purposeText}
            </p>
          </div>
        </div>

        {/* Verification */}
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-xs flex gap-4 items-start">
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-extrabold text-neutral-800">
              {content.verificationTitle}
            </h3>
            <p className="text-xs text-neutral-600 font-medium leading-relaxed mt-1">
              {content.verificationText}
            </p>
          </div>
        </div>

        {/* Complaints and Reporting */}
        <div className="bg-white rounded-2xl border border-neutral-100 p-5 shadow-xs flex gap-4 items-start">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-extrabold text-neutral-800">
              {content.grievanceTitle}
            </h3>
            <p className="text-xs text-neutral-600 font-medium leading-relaxed mt-1">
              {content.grievanceText}
            </p>
          </div>
        </div>
      </div>

      {/* Consequences Block */}
      <div className="bg-neutral-50/50 border border-neutral-250/50 rounded-2xl p-5 flex flex-col gap-4">
        <h3 className="text-xs font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 shrink-0 animate-bounce" />
          {isUr ? 'تادیبی پالیسی اور کارروائی' : 'Enforcement Process'}
        </h3>
        
        <p className="text-xs font-bold text-neutral-700 leading-relaxed">
          {content.actionsHeader}
        </p>

        {/* 3 Consequences Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-1.5">
          {/* Action 1 */}
          <div className="bg-white border border-rose-100/80 rounded-xl p-4 flex flex-col gap-2 shadow-xs shrink-0">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg w-fit">
              <Trash2 className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-rose-950">
              {content.action1Title}
            </h4>
            <p className="text-[11px] text-neutral-500 font-medium leading-normal">
              {content.action1Desc}
            </p>
          </div>

          {/* Action 2 */}
          <div className="bg-white border border-rose-100/80 rounded-xl p-4 flex flex-col gap-2 shadow-xs shrink-0">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg w-fit">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-rose-950">
              {content.action2Title}
            </h4>
            <p className="text-[11px] text-neutral-500 font-medium leading-normal">
              {content.action2Desc}
            </p>
          </div>

          {/* Action 3 */}
          <div className="bg-white border border-rose-100/80 rounded-xl p-4 flex flex-col gap-2 shadow-xs shrink-0">
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg w-fit">
              <Gavel className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-rose-950">
              {content.action3Title}
            </h4>
            <p className="text-[11px] text-neutral-500 font-medium leading-normal">
              {content.action3Desc}
            </p>
          </div>
        </div>
      </div>

      {/* Support / Official Email Complaint Corner */}
      <div className="bg-slate-900 text-slate-100 border border-slate-950 rounded-2xl p-5 shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-350">
            {content.supportEmail}
          </p>
          <p className="text-sm font-black text-white font-mono tracking-wide mt-1 underline decoration-indigo-400 select-all">
            {content.officialEmail}
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold flex items-center gap-1.5">
          <Scale className="w-3.5 h-3.5 text-emerald-400" />
          <span>VERIFIED ENFORCEMENT</span>
        </div>
      </div>

      {/* Footnote Goal */}
      <p className="text-[10px] text-neutral-400 font-medium text-center leading-relaxed">
        {content.footerGoal}
      </p>
    </div>
  );
};
