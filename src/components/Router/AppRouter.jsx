import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../MainLayout/MainLayout';
import { MENU_ITEMS } from '../MainLayout/menuItems';
import Login from '../Pages/Auth/Login';
import Customers from '../Pages/Management/Customers/Customers';
import Properties from '../Pages/Management/Properties/Properties';
import Dashboard from '../Pages/Dashboard/Dashboard';
import Bookings from '../Pages/Operations/Booking/Bookings';
import Jobs from '../Pages/Operations/Job/Jobs';
import Plans from '../Pages/Business/Plan/Plans';
import ServiceReports from '../Pages/Operations/ServiceReport/ServiceReports';
import Services from '../Pages/Operations/Service/Services';
import Sites from '../Pages/Management/Sites/Sites';
import Subscriptions from '../Pages/Business/Subscription/Subscriptions';
import Technicians from '../Pages/Operations/Technician/Technicians';
import AuditLogs from '../Pages/Settings/AuditLogs/AuditLogs';
import Complaints from '../Pages/Support/Ticket/Complaints';
import HelpSupport from '../Pages/Support/HelpSupport/HelpSupport';
import Invoices from '../Pages/Finance/Invoices/Invoices';
import Notifications from '../Pages/Support/Notifications/Notifications';
import Payments from '../Pages/Finance/Payments/Payments';
import Reports from '../Pages/Finance/Reports/Reports';
import Settings from '../Pages/Settings/Settings/Settings';
import Staff from '../Pages/Settings/Staff/Staff';

function getCurrentUserRole() {
    try {
        const raw =
            localStorage.getItem('solarcare_admin_session') ||
            sessionStorage.getItem('solarcare_admin_session');
        if (!raw) return 'Administrator';
        const parsed = JSON.parse(raw);
        return parsed?.role || 'Administrator';
    } catch {
        return 'Administrator';
    }
}

function RoleGuard({ menuKey, element }) {
    const role = getCurrentUserRole();
    const menuItem = MENU_ITEMS.find((item) => item.key === menuKey);
    if (menuItem?.roles && !menuItem.roles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    return element;
}

const AppRouter = () => {
    return (

        <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/" element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="customers" element={<RoleGuard menuKey="customers" element={<Customers />} />} />
                <Route path="properties" element={<RoleGuard menuKey="sites" element={<Properties />} />} />
                <Route path="sites" element={<RoleGuard menuKey="sites" element={<Properties />} />} />
                <Route path="installations" element={<RoleGuard menuKey="sites" element={<Sites />} />} />
                <Route path="plans" element={<RoleGuard menuKey="plans" element={<Plans />} />} />
                <Route path="subscriptions" element={<RoleGuard menuKey="subscriptions" element={<Subscriptions />} />} />
                <Route path="bookings" element={<RoleGuard menuKey="bookings" element={<Bookings />} />} />
                <Route path="jobs" element={<RoleGuard menuKey="calendar" element={<Jobs />} />} />
                <Route path="jobs/calendar" element={<RoleGuard menuKey="calendar" element={<Jobs />} />} />
                <Route path="jobs/list" element={<RoleGuard menuKey="bookings" element={<Bookings />} />} />
                <Route path="technicians" element={<RoleGuard menuKey="technicians" element={<Technicians />} />} />
                <Route path="services" element={<RoleGuard menuKey="bookings" element={<Services />} />} />
                <Route path="service-reports" element={<RoleGuard menuKey="service-reports" element={<ServiceReports />} />} />
                <Route path="complaints" element={<RoleGuard menuKey="complaints" element={<Complaints />} />} />
                <Route path="notifications" element={<RoleGuard menuKey="notifications" element={<Notifications />} />} />
                <Route path="help-support" element={<RoleGuard menuKey="complaints" element={<HelpSupport />} />} />
                <Route path="payments" element={<RoleGuard menuKey="payments" element={<Payments />} />} />
                <Route path="invoices" element={<RoleGuard menuKey="payments" element={<Invoices />} />} />
                <Route path="reports" element={<RoleGuard menuKey="reports" element={<Reports />} />} />
                <Route path="staff" element={<RoleGuard menuKey="staff" element={<Staff />} />} />
                <Route path="settings" element={<RoleGuard menuKey="settings" element={<Settings />} />} />
                <Route path="audit-logs" element={<RoleGuard menuKey="audit-logs" element={<AuditLogs />} />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default AppRouter