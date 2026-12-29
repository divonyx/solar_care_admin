import { useSearchParams } from 'react-router-dom';
import {
  Bell, Building2,
  CalendarClock,
  FileText, Headphones,
  IndianRupee, Receipt,
  MessageSquareWarning,
  Settings as SettingsIcon,
} from 'lucide-react';
import PageHeader from '../../../UI/PageHeader';
import GeneralSettingsSection from './GeneralSettingsSection';
import BookingSettingsSection from './BookingSettingsSection';
import ComplaintSettingsSection from './ComplaintSettingsSection';
import PricingSettingsSection from './PricingSettingsSection';
import InvoiceSettingsSection from './InvoiceSettingsSection';
import NotificationSettingsSection from './NotificationSettingsSection';
import SupportInfoSection from './SupportInfoSection';
import LegalPoliciesSection from './LegalPoliciesSection';
import { useTranslation } from '../../../../i18n/languageContextValue';

const SETTINGS_SECTIONS = [
  {
    key: 'general',
    label: 'General Settings',
    icon: Building2,
    Component: GeneralSettingsSection
  },
  {
    key: 'booking',
    label: 'Booking Settings',
    icon: CalendarClock,
    Component: BookingSettingsSection
  },
  {
    key: 'complaints',
    label: 'Complaint Settings',
    icon: MessageSquareWarning,
    Component: ComplaintSettingsSection
  },
  {
    key: 'pricing',
    label: 'Business, Tax & Pricing',
    icon: IndianRupee,
    Component: PricingSettingsSection
  },
  // {
  //   key: 'invoices',
  //   label: 'Invoice Settings',
  //   icon: Receipt,
  //   Component: InvoiceSettingsSection
  // },
  {
    key: 'notifications',
    label: 'Notification Settings',
    icon: Bell,
    Component: NotificationSettingsSection
  },
  {
    key: 'support',
    label: 'Help & Support',
    icon: Headphones,
    Component: SupportInfoSection
  },
  {
    key: 'legal',
    label: 'Legal & Policies',
    icon: FileText,
    Component: LegalPoliciesSection
  },
];

const Settings = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSection = searchParams.get('section');
  const activeItem =
    SETTINGS_SECTIONS.find((sec) => sec.key === requestedSection) || SETTINGS_SECTIONS[0];
  const ActiveComponent = activeItem.Component;

  return (
    <div className="space-y-5">
      <PageHeader
        icon={SettingsIcon}
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-2 space-y-0.5">
          {SETTINGS_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeItem.key === sec.key;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setSearchParams(sec.key === 'general' ? {} : { section: sec.key })}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer text-left ${active
                  ? 'bg-[#00397F] text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t(`settings.nav.${sec.key}`, sec.label)}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-9">
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
};

export default Settings;