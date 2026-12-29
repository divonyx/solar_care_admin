import { Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import MainLayout from '../MainLayout/MainLayout';
import { MENU_ITEMS } from '../MainLayout/menuItems';
import { isTokenExpired, normalizeRoleName } from '../../utils/auth';
import Login from '../Pages/Auth/Login';
import Profile from '../Pages/Auth/Profile';
import Customers from '../Pages/Management/Customers/Customers';
import Properties from '../Pages/Management/Properties/Properties';
import Dashboard from '../Pages/Dashboard/Dashboard';
import Bookings from '../Pages/Operations/Booking/Bookings';
import Jobs from '../Pages/Operations/Job/Jobs';
import Plans from '../Pages/Business/Plan/Plans';
import ServiceReports from '../Pages/Operations/ServiceReport/ServiceReports';
import Sites from '../Pages/Management/Sites/Sites';
import Subscriptions from '../Pages/Business/Subscription/Subscriptions';
import Technicians from '../Pages/Operations/Technician/Technicians';
import AuditLogs from '../Pages/Settings/AuditLogs/AuditLogs';
import Complaints from '../Pages/Support/Ticket/Complaints';
import Faqs from '../Pages/Support/Faqs/Faqs';
import Invoices from '../Pages/Finance/Invoices/Invoices';
import Notifications from '../Pages/Support/Notifications/Notifications';
import Payments from '../Pages/Finance/Payments/Payments';
import Reports from '../Pages/Finance/Reports/Reports';
import Settings from '../Pages/Settings/Settings/Settings';
import Staff from '../Pages/Settings/Staff/Staff';

function ProtectedRoute({ children }) {
    const token = useSelector((state) => state.auth.token);
    if (!token || isTokenExpired(token)) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

function PublicRoute({ children }) {
    const token = useSelector((state) => state.auth.token);
    if (token && !isTokenExpired(token)) {
        return <Navigate to="/" replace />;
    }
    return children;
}

function RoleGuard({ menuKey, element }) {
    const admin = useSelector((state) => state.auth.admin);
    const role = normalizeRoleName(admin?.role);
    const menuItem = MENU_ITEMS.find((item) => item.key === menuKey);
    if (menuItem?.roles && !menuItem.roles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    return element;
}

const AppRouter = () => {
    return (
        <>
            <Toaster
                position="bottom-right"
                toastOptions={{
                    duration: 3000,
                    style: { background: '#fff', color: '#363636', fontSize: '14px', padding: '12px 16px', minWidth: '260px' },
                    success: {
                        duration: 3000,
                        iconTheme: { primary: '#00397F', secondary: '#fff' },
                    },
                    error: {
                        duration: 3500,
                        iconTheme: { primary: '#ef4444', secondary: '#fff' },
                    },
                }}
            />
            <Routes>
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="profile" element={<Profile />} />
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
                    <Route path="service-reports" element={<RoleGuard menuKey="service-reports" element={<ServiceReports />} />} />
                    <Route path="complaints" element={<RoleGuard menuKey="complaints" element={<Complaints />} />} />
                    <Route path="faqs" element={<RoleGuard menuKey="faqs" element={<Faqs />} />} />
                    <Route path="notifications" element={<RoleGuard menuKey="notifications" element={<Notifications />} />} />
                    <Route path="payments" element={<RoleGuard menuKey="payments" element={<Payments />} />} />
                    <Route path="invoices" element={<RoleGuard menuKey="payments" element={<Invoices />} />} />
                    <Route path="reports" element={<RoleGuard menuKey="reports" element={<Reports />} />} />
                    <Route path="staff" element={<RoleGuard menuKey="staff" element={<Staff />} />} />
                    <Route path="settings" element={<RoleGuard menuKey="settings" element={<Settings />} />} />
                    <Route path="audit-logs" element={<RoleGuard menuKey="audit-logs" element={<AuditLogs />} />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
};

export default AppRouter;