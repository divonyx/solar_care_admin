import { MENU_ITEMS } from './menuItems';
import { useTranslation } from '../../i18n/languageContextValue';

const SidebarMenu = ({
    activeKey = 'dashboard',
    currentPath,
    collapsed = false,
    notificationCount = 0,
    userRole = 'Administrator',
    onSelect,
}) => {
    const { t } = useTranslation();
    const visibleItems = MENU_ITEMS.filter(
        (item) => !item.roles || !userRole || item.roles.includes(userRole)
    );

    const checkActive = (item) => {
        if (!currentPath) return activeKey === item.key;
        const targets = item.matchPaths || [item.path];
        return targets.some((target) => {
            if (target === '/') return currentPath === '/' || currentPath === '/dashboard';
            if (target === '/jobs') return currentPath === '/jobs';
            return currentPath === target || currentPath.startsWith(`${target}/`);
        });
    };

    return (
        <nav aria-label="Sidebar Navigation" className="flex-1 overflow-y-auto py-2 scrollbar-thin">

            <div className="space-y-0.5">
                {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = checkActive(item);
                    const badgeCount =
                        item.badgeKey === 'notifications' ? notificationCount : item.badge;

                    const label = t(`sidebar.menu.${item.key}`, item.label);

                    return (
                        <button
                            key={item.key}
                            type="button"
                            title={collapsed ? label : undefined}
                            onClick={() => onSelect?.(item)}
                            className={`group w-full flex items-center ${collapsed ? 'justify-center px-3' : 'justify-between px-5'
                                } py-[8.5px] text-[13px] transition-colors cursor-pointer ${isActive
                                    ? 'bg-[#0052B4] text-white font-semibold shadow-[inset_3px_0_0_0_#60A5FA]'
                                    : 'text-slate-200/90 hover:bg-white/[0.08] hover:text-white font-medium'}`}
                        >
                            <span
                                className={`flex items-center ${collapsed ? '' : 'gap-3 min-w-0'}`}
                            >
                                <Icon
                                    className={`w-[17px] h-[17px] shrink-0 transition-colors ${isActive
                                        ? 'text-white'
                                        : 'text-slate-200/85 group-hover:text-white'}`}
                                    strokeWidth={1.9}
                                    aria-hidden="true"
                                />
                                {!collapsed && <span className="truncate">{label}</span>}
                            </span>

                            {!collapsed && badgeCount > 0 && (
                                <span className="ml-2 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#EF4444] text-white text-[11px] font-bold leading-none shadow-sm">
                                    {badgeCount > 99 ? '99+' : badgeCount}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default SidebarMenu;