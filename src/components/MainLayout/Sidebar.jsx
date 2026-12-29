import SidebarMenu from './SidebarMenu';
import { useTranslation } from '../../i18n/languageContextValue';

function SolarCareLogo() {
    return (
        <svg
            className="w-10 h-10 shrink-0"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <g stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round">
                <path d="M24 3v4" />
                <path d="M13 7l2.5 2.5" />
                <path d="M35 7l-2.5 2.5" />
                <path d="M7.5 15.5l3.5 1.2" />
                <path d="M40.5 15.5l-3.5 1.2" />
            </g>
            <path d="M14 21a10 10 0 0 1 20 0H14Z" fill="#FBBF24" />
            <path
                d="M5 34c5-7 13-10 21-8 7 1.8 12 1 17-2-2.5 9-10 16-20 16-8.5 0-15-2.5-18-6Z"
                fill="#22C55E"
                opacity="0.92"
            />
            <path d="M8 22h14l-2.2 12H5.8L8 22Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1.2" />
            <path d="M15 22l-2.2 12M7 26h13.8M6.4 30h13.8" stroke="#E0F2FE" strokeWidth="1" />
            <path d="M25.5 22H40l2.2 12H27.7l-2.2-12Z" fill="#0284C7" stroke="#E0F2FE" strokeWidth="1.2" />
            <path d="M32.8 22 35 34M26.2 26h14.4M27 30h14.4" stroke="#E0F2FE" strokeWidth="1" />
        </svg>
    );
}

function PromoCardArtwork() {
    return (
        <svg
            className="absolute inset-0 w-full h-full object-cover"
            viewBox="0 0 220 130"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="55%" stopColor="#BAE6FD" />
                    <stop offset="100%" stopColor="#E0F2FE" />
                </linearGradient>
                <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#00397F" />
                </linearGradient>
                <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1E3A8A" />
                    <stop offset="50%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#0369A1" />
                </linearGradient>
                <linearGradient id="overlayGrad" x1="0" y1="0" x2="1" y2="0.2">
                    <stop offset="0%" stopColor="#00224D" stopOpacity="0.94" />
                    <stop offset="58%" stopColor="#00397F" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#00397F" stopOpacity="0.15" />
                </linearGradient>
            </defs>

            <rect width="220" height="130" fill="url(#skyGrad)" />
            <circle cx="156" cy="24" r="24" fill="#FEF9C3" opacity="0.7" />
            <circle cx="156" cy="24" r="11" fill="#FDE047" />
            <path d="M0 78 Q70 55 140 72 T220 62 L220 130 L0 130 Z" fill="url(#hillGrad)" />
            <g transform="translate(86, 30) skewX(-18)">
                <rect x="0" y="16" width="128" height="62" rx="3" fill="url(#panelGrad)" stroke="#E0F2FE" strokeWidth="1.5" />
                <path
                    d="M25 16v62M50 16v62M75 16v62M100 16v62M0 32h128M0 48h128M0 64h128"
                    stroke="#BAE6FD"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                />
            </g>
            <rect width="220" height="130" fill="url(#overlayGrad)" />
        </svg>
    );
}

const Sidebar = ({
    activeKey = 'dashboard',
    currentPath,
    collapsed = false,
    isOpen = false,
    notificationCount = 0,
    userRole = 'Administrator',
    onCloseMobile,
    onSelectMenu,
    onPromoLearnMore,
}) => {
    const { t } = useTranslation();
    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
                    onClick={onCloseMobile}
                    aria-hidden="true"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#00397F] text-white transition-all duration-200 ease-out lg:sticky lg:top-0 lg:h-screen shrink-0 ${collapsed ? 'lg:w-[74px]' : 'lg:w-[238px]'
                    } w-[238px] ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
            >
                <div
                    className={`h-16 flex items-center ${collapsed ? 'lg:justify-center lg:px-2 px-5 justify-between' : 'justify-between px-5'} shrink-0 border-b border-white/[0.07]`}
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        <SolarCareLogo />
                        {!collapsed && (
                            <div className="min-w-0">
                                <div className="text-[19px] font-bold tracking-tight text-white leading-none">
                                    {t('sidebar.brandName')}
                                </div>
                                <p className="mt-1 text-[9.5px] text-blue-100/75 tracking-wide truncate">
                                    {t('sidebar.tagline')}
                                </p>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close sidebar"
                        className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                        </svg>
                    </button>
                </div>

                <SidebarMenu
                    activeKey={activeKey}
                    currentPath={currentPath}
                    collapsed={collapsed}
                    notificationCount={notificationCount}
                    userRole={userRole}
                    onSelect={(item) => {
                        onSelectMenu?.(item);
                        onCloseMobile?.();
                    }}
                />

                {!collapsed && (
                    <div className="p-3.5 pt-2 shrink-0">
                        <div className="relative rounded-xl overflow-hidden border border-white/15 shadow-lg min-h-[112px] flex flex-col justify-between p-3.5">
                            <PromoCardArtwork />
                            <div className="relative z-10">
                                <p className="text-[14px] font-bold leading-snug text-white drop-shadow-sm">
                                    {t('sidebar.promoTitleLine1')}
                                    <br />
                                    {t('sidebar.promoTitleLine2')}
                                </p>
                            </div>
                            <div className="relative z-10 mt-3">
                                <button
                                    type="button"
                                    onClick={onPromoLearnMore}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#00397F] text-[11.5px] font-bold px-3 py-1.5 shadow-sm transition-colors cursor-pointer"
                                >
                                    <span>{t('sidebar.learnMore')}</span>
                                    <span aria-hidden="true">→</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </aside>
        </>
    );
}

export default Sidebar