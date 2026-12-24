import { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import ConfirmModel from '../../../UI/ConfirmModel';
import ActionMenu from '../../../UI/ActionMenu';
import DataTable from '../../../UI/DataTable';
import PageHeader from '../../../UI/PageHeader';
import StatCard from '../../../UI/StatCard';
import StatusBadge from '../../../UI/StatusBadge';
import AddCustomer from './AddCustomer';
import ViewCustomer from './ViewCustomer';

const INITIAL_CUSTOMERS = [
  {
    id: 'CUST-001',
    name: 'Priya Sharma',
    mobile: '+91 98765 43210',
    email: 'priya@email.com',
    city: 'Surat',
    state: 'Gujarat',
    zone: 'Adajan',
    type: 'Residential',
    preferredLanguage: 'English',
    totalSites: 2,
    panels: 20,
    activeSubscription: 'Annual Residential · SUB-1001',
    subscriptionStatus: 'Active',
    registrationDate: '01 Jan 2026',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Active',
    avatarTone: 'bg-blue-100 text-[#00397F]',
    addresses: [
      {
        siteName: 'Green Villa Bungalow #12',
        address: '12 Green Villa Society, Near LP Savani Rd',
        locality: 'Adajan',
        city: 'Surat, Gujarat - 395009',
        contact: 'Priya Sharma · +91 98765 43210',
        accessNotes: 'Terrace key available with security guard.',
        isDefault: true,
      },
      {
        siteName: 'Pal Lakeview Duplex',
        address: '45 Lakeview Residency, Pal Gam',
        locality: 'Pal',
        city: 'Surat, Gujarat - 395009',
        contact: 'Rajesh Sharma · +91 98765 43211',
        accessNotes: 'Call 15 mins prior to arrival.',
        isDefault: false,
      },
    ],
    installations: [
      {
        id: 'INST-101',
        siteName: 'Green Villa Bungalow #12',
        category: 'Residential',
        panelCount: 12,
        capacityKw: '6.5 kW',
        panelMake: 'Waaree Mono PERC',
        inverterMake: 'Growatt 6kW',
        roofType: 'Flat RCC Terrace',
      },
      {
        id: 'INST-102',
        siteName: 'Pal Lakeview Duplex',
        category: 'Residential',
        panelCount: 8,
        capacityKw: '4.4 kW',
        panelMake: 'Adani Bifacial',
        inverterMake: 'Sungrow 5kW',
        roofType: 'Sloped Shed',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-1001',
        planName: 'Annual Residential Care',
        ratePerPanel: 50,
        panels: 20,
        startDate: '01 Jan 2026',
        renewalDate: '31 Dec 2026',
        status: 'Active',
        visitsUsed: '9 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-88412',
        invoiceId: 'INV-2026-0101',
        date: '01 Jan 2026',
        method: 'UPI · Razorpay',
        amount: 14160,
        status: 'Verified',
      },
    ],
    visits: [
      { id: 'JOB-2041', date: '17 Dec 2026', slot: '09:30 AM', technician: 'Karan Patel', status: 'Completed' },
      { id: 'JOB-1960', date: '17 Nov 2026', slot: '10:00 AM', technician: 'Karan Patel', status: 'Completed' },
    ],
    complaints: [],
    auditLog: [
      { at: '01 Jan 2026', actor: 'Customer App', note: 'Registered via OTP and activated SUB-1001.' },
    ],
  },
  {
    id: 'CUST-002',
    name: 'Ramesh Patel',
    mobile: '+91 98245 67890',
    email: 'ramesh@email.com',
    city: 'Surat',
    state: 'Gujarat',
    zone: 'Vesu',
    type: 'Residential',
    preferredLanguage: 'Gujarati',
    totalSites: 1,
    panels: 15,
    activeSubscription: 'Annual Residential · SUB-1008',
    subscriptionStatus: 'Active',
    registrationDate: '15 Feb 2026',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Active',
    avatarTone: 'bg-sky-100 text-sky-700',
    addresses: [
      {
        siteName: 'Surya Row House 7',
        address: '7 Surya Residency, VIP Road',
        locality: 'Vesu',
        city: 'Surat, Gujarat - 395007',
        contact: 'Ramesh Patel · +91 98245 67890',
        accessNotes: 'Water tap available on east terrace.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-109',
        siteName: 'Surya Row House 7',
        category: 'Residential',
        panelCount: 15,
        capacityKw: '8.0 kW',
        panelMake: 'Tata Power Solar',
        inverterMake: 'Fronius 8kW',
        roofType: 'Flat RCC Terrace',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-1008',
        planName: 'Annual Residential Care',
        ratePerPanel: 50,
        panels: 15,
        startDate: '15 Feb 2026',
        renewalDate: '14 Feb 2027',
        status: 'Active',
        visitsUsed: '10 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-89004',
        invoiceId: 'INV-2026-0142',
        date: '15 Feb 2026',
        method: 'NetBanking',
        amount: 9000,
        status: 'Verified',
      },
    ],
    visits: [
      { id: 'JOB-2055', date: '22 Dec 2026', slot: '11:00 AM', technician: 'Suresh Parmar', status: 'Upcoming' },
    ],
    complaints: [
      {
        ticket: 'CMP-888',
        category: 'Inverter / System Concern',
        priority: 'High',
        status: 'Acknowledged',
        resolution: 'Assigned senior technician for inverter indicator verification.',
      },
    ],
    auditLog: [
      { at: '15 Feb 2026', actor: 'Customer App', note: 'Verified payment TXN-89004.' },
    ],
  },
  {
    id: 'CUST-003',
    name: 'Dhaval Patel',
    mobile: '+91 99099 88777',
    email: 'dhaval@email.com',
    city: 'Vadodara',
    state: 'Gujarat',
    zone: 'Makarpura',
    type: 'Industrial',
    preferredLanguage: 'English',
    totalSites: 3,
    panels: 120,
    activeSubscription: 'Renewal Due · SUB-1042',
    subscriptionStatus: 'Renewal Due',
    registrationDate: '25 Dec 2025',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Active',
    avatarTone: 'bg-violet-100 text-violet-700',
    addresses: [
      {
        siteName: 'Patel Precision Plant 1',
        address: 'Plot 18, GIDC Makarpura',
        locality: 'Makarpura',
        city: 'Vadodara, Gujarat - 390010',
        contact: 'Plant Supervisor · +91 99099 88778',
        accessNotes: 'Safety helmet & harness mandatory for roof access.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-115',
        siteName: 'Patel Precision Plant 1',
        category: 'Industrial',
        panelCount: 120,
        capacityKw: '65 kW',
        panelMake: 'Vikram Solar Eldora',
        inverterMake: 'ABB 60kW',
        roofType: 'Industrial Tin Shed',
      },
    ],
    pendingPanelRequest: {
      id: 'REQ-402',
      currentPanels: 120,
      requestedPanels: 140,
      ratePerPanel: 30,
      reason: 'Added 20 panels on North Warehouse Shed',
      requestedAt: '14 Dec 2026',
    },
    contracts: [
      {
        id: 'SUB-1042',
        planName: 'Annual Industrial Care',
        ratePerPanel: 30,
        panels: 120,
        startDate: '25 Dec 2025',
        renewalDate: '24 Dec 2026',
        status: 'Renewal Due',
        visitsUsed: '12 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-87119',
        invoiceId: 'INV-2025-1208',
        date: '25 Dec 2025',
        method: 'NEFT · Offline Ref',
        amount: 43200,
        status: 'Verified',
      },
    ],
    visits: [
      { id: 'JOB-2043', date: '18 Dec 2026', slot: '11:30 AM', technician: 'Mahesh Joshi', status: 'Upcoming' },
    ],
    complaints: [
      {
        ticket: 'CMP-884',
        category: 'Billing / Payment',
        priority: 'Low',
        status: 'Resolved',
        resolution: 'GST invoice PDF regenerated and sent to billing email.',
      },
    ],
    auditLog: [
      { at: '14 Dec 2026', actor: 'Customer App', note: 'Submitted panel increase request: 120 → 140 panels.' },
    ],
  },
  {
    id: 'CUST-004',
    name: 'Neha Mehta',
    mobile: '+91 90123 45678',
    email: 'neha@email.com',
    city: 'Ahmedabad',
    state: 'Gujarat',
    zone: 'Satellite',
    type: 'Residential',
    preferredLanguage: 'Hindi',
    totalSites: 1,
    panels: 12,
    activeSubscription: 'Pending Payment · SUB-1051',
    subscriptionStatus: 'Pending',
    registrationDate: '14 Dec 2026',
    registrationSource: 'Customer App',
    isNew: true,
    status: 'Active',
    avatarTone: 'bg-amber-100 text-amber-700',
    addresses: [
      {
        siteName: 'Sunview Bungalows 4B',
        address: '4B Sunview Enclave, Jodhpur Cross Rd',
        locality: 'Satellite',
        city: 'Ahmedabad, Gujarat - 380015',
        contact: 'Neha Mehta · +91 90123 45678',
        accessNotes: 'Morning slot preferred before 10 AM.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-121',
        siteName: 'Sunview Bungalows 4B',
        category: 'Residential',
        panelCount: 12,
        capacityKw: '6.0 kW',
        panelMake: 'Loom Solar Shark',
        inverterMake: 'Luminous 6kW',
        roofType: 'Flat RCC Terrace',
      },
    ],
    pendingPanelRequest: {
      id: 'REQ-405',
      currentPanels: 12,
      requestedPanels: 16,
      ratePerPanel: 50,
      reason: 'Installed 4 extra panels on pergola',
      requestedAt: '16 Dec 2026',
    },
    contracts: [
      {
        id: 'SUB-1051',
        planName: 'Annual Residential Care',
        ratePerPanel: 50,
        panels: 12,
        startDate: '10 Dec 2026',
        renewalDate: '09 Dec 2027',
        status: 'Pending',
        visitsUsed: '0 / 12',
      },
    ],
    payments: [],
    visits: [
      { id: 'JOB-2044', date: '17 Dec 2026', slot: '08:30 AM', technician: 'Karan Patel', status: 'Missed' },
    ],
    complaints: [
      {
        ticket: 'CMP-891',
        category: 'Missed Visit',
        priority: 'High',
        status: 'In Progress',
        resolution: 'Priority replacement visit scheduled for tomorrow 09:00 AM.',
      },
    ],
    auditLog: [
      { at: '14 Dec 2026', actor: 'Customer App', note: 'Registered via mobile + OTP.' },
    ],
  },
  {
    id: 'CUST-005',
    name: 'Sanjay Kumar',
    mobile: '+91 90909 90909',
    email: 'sanjay@email.com',
    city: 'Surat',
    state: 'Gujarat',
    zone: 'Piplod',
    type: 'Residential',
    preferredLanguage: 'English',
    totalSites: 1,
    panels: 10,
    activeSubscription: 'Annual Residential · SUB-1055',
    subscriptionStatus: 'Active',
    registrationDate: '05 Mar 2026',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Active',
    avatarTone: 'bg-orange-100 text-orange-700',
    addresses: [
      {
        siteName: 'Shantiniketan Apt Terrace',
        address: 'Flat 602, Shantiniketan, Dumas Road',
        locality: 'Piplod',
        city: 'Surat, Gujarat - 395007',
        contact: 'Sanjay Kumar · +91 90909 90909',
        accessNotes: 'Society caretaker opens terrace door.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-124',
        siteName: 'Shantiniketan Apt Terrace',
        category: 'Residential',
        panelCount: 10,
        capacityKw: '5.4 kW',
        panelMake: 'Waaree',
        inverterMake: 'Polycab 5kW',
        roofType: 'Elevated Structure',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-1055',
        planName: 'Annual Residential Care',
        ratePerPanel: 50,
        panels: 10,
        startDate: '05 Mar 2026',
        renewalDate: '04 Mar 2027',
        status: 'Active',
        visitsUsed: '9 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-89941',
        invoiceId: 'INV-2026-0218',
        date: '05 Mar 2026',
        method: 'UPI',
        amount: 6000,
        status: 'Verified',
      },
    ],
    visits: [
      { id: 'JOB-1998', date: '05 Dec 2026', slot: '09:00 AM', technician: 'Karan Patel', status: 'Completed' },
    ],
    complaints: [],
    auditLog: [],
  },
  {
    id: 'CUST-006',
    name: 'Amit Shah',
    mobile: '+91 91717 71717',
    email: 'amit@email.com',
    city: 'Rajkot',
    state: 'Gujarat',
    zone: 'Shapar',
    type: 'Industrial',
    preferredLanguage: 'Gujarati',
    totalSites: 2,
    panels: 80,
    activeSubscription: 'Annual Industrial · SUB-0982',
    subscriptionStatus: 'Expired',
    registrationDate: '01 Oct 2025',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Inactive',
    avatarTone: 'bg-rose-100 text-rose-700',
    addresses: [
      {
        siteName: 'Shah Foundry Works',
        address: 'Plot 92, Shapar Veraval GIDC',
        locality: 'Shapar',
        city: 'Rajkot, Gujarat - 360024',
        contact: 'Amit Shah · +91 91717 71717',
        accessNotes: 'Closed on Wednesdays.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-132',
        siteName: 'Shah Foundry Works',
        category: 'Industrial',
        panelCount: 80,
        capacityKw: '44 kW',
        panelMake: 'Goldi Solar',
        inverterMake: 'Sungrow 50kW',
        roofType: 'Industrial Tin Shed',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-0982',
        planName: 'Annual Industrial Care',
        ratePerPanel: 30,
        panels: 80,
        startDate: '01 Oct 2025',
        renewalDate: '30 Sep 2026',
        status: 'Expired',
        visitsUsed: '12 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-84210',
        invoiceId: 'INV-2025-0982',
        date: '01 Oct 2025',
        method: 'Bank Transfer',
        amount: 28800,
        status: 'Verified',
      },
    ],
    visits: [],
    complaints: [],
    auditLog: [
      { at: '05 Oct 2026', actor: 'Admin', note: 'Deactivated account on customer request; financial records retained.' },
    ],
  },
  {
    id: 'CUST-007',
    name: 'Rohan Kulkarni',
    mobile: '+91 98989 89898',
    email: 'rohan.k@email.com',
    city: 'Surat',
    state: 'Gujarat',
    zone: 'Vesu',
    type: 'Residential',
    preferredLanguage: 'English',
    totalSites: 1,
    panels: 14,
    activeSubscription: 'Annual Residential · SUB-1069',
    subscriptionStatus: 'Active',
    registrationDate: '17 Dec 2026',
    registrationSource: 'Customer App',
    isNew: true,
    status: 'Active',
    avatarTone: 'bg-teal-100 text-teal-700',
    addresses: [
      {
        siteName: 'Kulkarni Villa',
        address: '14 Palm Avenue, Vesu',
        locality: 'Vesu',
        city: 'Surat, Gujarat - 395007',
        contact: 'Rohan Kulkarni · +91 98989 89898',
        accessNotes: 'Side staircase direct to terrace.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-139',
        siteName: 'Kulkarni Villa',
        category: 'Residential',
        panelCount: 14,
        capacityKw: '7.5 kW',
        panelMake: 'Tata Power Solar',
        inverterMake: 'Growatt 7kW',
        roofType: 'Flat RCC Terrace',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-1069',
        planName: 'Annual Residential Care',
        ratePerPanel: 50,
        panels: 14,
        startDate: '17 Dec 2026',
        renewalDate: '16 Dec 2027',
        status: 'Active',
        visitsUsed: '0 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-90450',
        invoiceId: 'INV-2026-0944',
        date: '17 Dec 2026',
        method: 'UPI · Razorpay',
        amount: 9912,
        status: 'Verified',
      },
    ],
    visits: [],
    complaints: [],
    auditLog: [
      { at: '17 Dec 2026', actor: 'Customer App', note: 'New customer registered via OTP.' },
    ],
  },
  {
    id: 'CUST-008',
    name: 'Apex Textile Mills',
    mobile: '+91 97777 67676',
    email: 'ops@apextextiles.in',
    city: 'Surat',
    state: 'Gujarat',
    zone: 'GIDC Sachin',
    type: 'Industrial',
    preferredLanguage: 'English',
    totalSites: 4,
    panels: 185,
    activeSubscription: 'Annual Industrial · SUB-1064',
    subscriptionStatus: 'Active',
    registrationDate: '01 Apr 2026',
    registrationSource: 'Customer App',
    isNew: false,
    status: 'Active',
    avatarTone: 'bg-indigo-100 text-indigo-700',
    addresses: [
      {
        siteName: 'GIDC Plot 44, Unit B',
        address: 'Plot 44, Road No 4, Sachin GIDC',
        locality: 'GIDC Sachin',
        city: 'Surat, Gujarat - 394230',
        contact: 'Vikash Singh · +91 97777 67676',
        accessNotes: 'Report at Main Gate #2 with ID.',
        isDefault: true,
      },
    ],
    installations: [
      {
        id: 'INST-148',
        siteName: 'GIDC Plot 44, Unit B',
        category: 'Industrial',
        panelCount: 185,
        capacityKw: '100 kW',
        panelMake: 'Adani Mono PERC',
        inverterMake: 'Huawei 100kW',
        roofType: 'Industrial Tin Shed',
      },
    ],
    pendingPanelRequest: null,
    contracts: [
      {
        id: 'SUB-1064',
        planName: 'Annual Industrial Care',
        ratePerPanel: 30,
        panels: 185,
        startDate: '01 Apr 2026',
        renewalDate: '31 Mar 2027',
        status: 'Active',
        visitsUsed: '8 / 12',
      },
    ],
    payments: [
      {
        id: 'TXN-90221',
        invoiceId: 'INV-2026-0312',
        date: '01 Apr 2026',
        method: 'NEFT',
        amount: 74659,
        status: 'Verified',
      },
    ],
    visits: [
      { id: 'JOB-2042', date: '17 Dec 2026', slot: '10:30 AM', technician: 'Rohan Desai', status: 'In Progress' },
    ],
    complaints: [
      {
        ticket: 'CMP-890',
        category: 'Cleaning Quality',
        priority: 'Medium',
        status: 'Under Review',
        resolution: 'Supervisor reviewing post-wash panel photos.',
      },
    ],
    auditLog: [],
  },
];

const Customers = () => {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    customer: null
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    customer: null,
  });

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (q) {
        const matches =
          c.name.toLowerCase().includes(q) ||
          c.mobile.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (segmentFilter === 'Active' && c.status !== 'Active') return false;
      if (segmentFilter === 'Inactive' && c.status !== 'Inactive') return false;
      if (segmentFilter === 'New Customers' && !c.isNew) return false;
      if (cityFilter !== 'All' && c.city !== cityFilter) return false;
      if (categoryFilter !== 'All' && c.type !== categoryFilter) return false;
      return true;
    });
  }, [customers, searchQuery, segmentFilter, cityFilter, categoryFilter]);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, currentPage, pageSize]);

  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.status === 'Active').length;
    const inactive = customers.filter((c) => c.status === 'Inactive').length;
    const newlyRegistered = customers.filter((c) => c.isNew).length;
    return { total, active, inactive, newlyRegistered };
  }, [customers]);

  const handleSaveCustomer = (payload, editingId) => {
    const today = '17 Dec 2026';
    if (!editingId) {
      const nextNum = customers.length + 1;
      const newCustomer = {
        id: `CUST-${String(nextNum).padStart(3, '0')}`,
        name: payload.name,
        mobile: payload.mobile,
        email: payload.email,
        city: payload.city,
        state: 'Gujarat',
        zone: payload.zone,
        type: 'Residential',
        preferredLanguage: payload.preferredLanguage,
        totalSites: 0,
        panels: 0,
        activeSubscription: 'None',
        subscriptionStatus: 'None',
        registrationDate: today,
        registrationSource: 'Admin Created',
        isNew: true,
        status: payload.status,
        avatarTone: 'bg-blue-100 text-[#00397F]',
        addresses: [],
        installations: [],
        pendingPanelRequest: null,
        contracts: [],
        payments: [],
        visits: [],
        complaints: [],
        auditLog: [{ at: today, actor: 'Admin', note: payload.auditNote }],
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      return;
    }

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== editingId) return c;
        return {
          ...c,
          name: payload.name,
          mobile: payload.mobile,
          email: payload.email,
          preferredLanguage: payload.preferredLanguage,
          city: payload.city,
          zone: payload.zone,
          status: payload.status,
          auditLog: [{ at: today, actor: 'Admin', note: payload.auditNote }, ...(c.auditLog || [])],
        };
      })
    );
  };

  const handleConfirmAction = (reason) => {
    const { customer } = confirmState;
    if (!customer) return;

    const nextStatus = customer.status === 'Inactive' ? 'Active' : 'Inactive';
    const note =
      reason ||
      (nextStatus === 'Inactive'
        ? 'Deactivated account; financial & service history retained.'
        : 'Reactivated customer account.');

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customer.id
          ? {
            ...c,
            status: nextStatus,
            auditLog: [{ at: '17 Dec 2026', actor: 'Admin', note }, ...(c.auditLog || [])],
          }
          : c
      )
    );
    setConfirmState({ isOpen: false, customer: null });
  };

  const handleExportCsv = () => {
    const headers = [
      'Customer ID',
      'Customer Name',
      'Mobile Number',
      'Email',
      'Registration Date',
      'Total Properties',
      'Subscription Status',
      'Account Status',
    ];
    const rows = filteredCustomers.map((c) => [
      c.id,
      `"${c.name}"`,
      `"${c.mobile}"`,
      c.email || '',
      c.registrationDate,
      c.totalSites,
      c.subscriptionStatus || 'None',
      c.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'solar-care-customers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'id',
      header: 'Customer ID',
      className: 'font-semibold text-slate-700 whitespace-nowrap',
    },
    {
      key: 'name',
      header: 'Customer Name',
      render: (row) => {
        const initials = String(row.name || 'C')
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join('');
        return (
          <div className="flex items-center gap-2.5 min-w-[175px]">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${row.avatarTone || 'bg-blue-100 text-[#00397F]'}`}
            >
              {initials}
            </span>
            <div className="min-w-0">
              <div className="font-medium text-slate-800 truncate">{row.name}</div>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                {row.isNew && (
                  <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
                    New
                  </span>
                )}
                <span className="text-[10px] font-medium text-slate-400">
                  {row.registrationSource || 'Customer App'}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'mobile',
      header: 'Mobile Number',
      className: 'text-slate-600 whitespace-nowrap',
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => (
        <span className="text-slate-600 whitespace-nowrap">{row.email || '—'}</span>
      ),
    },
    {
      key: 'registrationDate',
      header: 'Registration Date',
      className: 'text-xs text-slate-600 whitespace-nowrap',
    },
    {
      key: 'totalSites',
      header: 'Total Properties',
      align: 'center',
      className: 'font-semibold text-slate-700',
    },
    {
      key: 'subscriptionStatus',
      header: 'Subscription Status',
      render: (row) => (
        <div className="space-y-0.5 whitespace-nowrap">
          <StatusBadge status={row.subscriptionStatus || 'None'} />
          <p className="text-[11px] text-slate-400 truncate max-w-[175px]">
            {row.activeSubscription}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      render: (row) => (
        <ActionMenu
          label={`Actions for ${row.name}`}
          items={[
            {
              label: 'View Customer',
              icon: Eye,
              tone: 'success',
              onClick: () => setSelectedCustomerId(row.id),
            },
            {
              label: 'Edit Customer',
              icon: Edit3,
              tone: 'info',
              onClick: () => setFormModalState({
                isOpen: true,
                customer: row
              }),
            },
            {
              label: row.status === 'Inactive' ? 'Activate Customer' : 'Deactivate Customer',
              icon: row.status === 'Inactive' ? UserCheck : UserX,
              tone: row.status === 'Inactive' ? 'success' : 'danger',
              divider: true,
              onClick: () => setConfirmState({
                isOpen: true,
                customer: row
              }),
            },
          ]}
        />
      ),
    },
  ];

  const confirmTarget = confirmState.customer;
  const isReactivate = confirmTarget?.status === 'Inactive';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Management"
        subtitle={`Total ${stats.total} customers registered via Customer App & manual onboarding · manage personal profiles & account status`}
        actions={
          <button
            type="button"
            onClick={() => setFormModalState({
              isOpen: true,
              customer: null
            })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00397F] hover:bg-[#002B61] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Customers"
          value={stats.total}
          icon={Users}
        />
        <StatCard
          title="Active Customers"
          value={stats.active}
          icon={ShieldCheck}
        />
        <StatCard
          title="Inactive Customers"
          value={stats.inactive}
          icon={UserX}
        />
        <StatCard
          title="New Customers"
          value={stats.newlyRegistered}
          icon={UserPlus}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedCustomers}
        minTableWidth="min-w-[1040px]"
        emptyMessage="No customers match your search or filter."
        onRowClick={(row) => setSelectedCustomerId(row.id)}
        toolbar={
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex items-center flex-1 min-w-0 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by customer name, mobile number, or email..."
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-[#00397F] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by city"
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Cities</option>
                <option value="Surat">Surat</option>
                <option value="Vadodara">Vadodara</option>
                <option value="Ahmedabad">Ahmedabad</option>
                <option value="Rajkot">Rajkot</option>
              </select>

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#00397F] focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Residential">Residential</option>
                <option value="Industrial">Industrial</option>
              </select>

              <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 gap-1">
                {['All', 'Active', 'Inactive', 'New Customers'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setSegmentFilter(filter);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${segmentFilter === filter
                      ? 'bg-[#00397F] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#00397F]" />
                <span>Export</span>
              </button>
            </div>
          </div>
        }
        pagination={{
          currentPage,
          pageSize,
          totalItems: filteredCustomers.length,
          itemLabel: 'customers',
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          },
        }}
      />

      {selectedCustomer && (
        <ViewCustomer
          key={selectedCustomer.id}
          customer={selectedCustomer}
          onClose={() => setSelectedCustomerId(null)}
          onEdit={(cust) => setFormModalState({
            isOpen: true,
            customer: cust
          })}
        />
      )}

      {formModalState.isOpen && (
        <AddCustomer
          key={formModalState.customer?.id || 'new-customer'}
          isOpen={formModalState.isOpen}
          customer={formModalState.customer}
          onClose={() => setFormModalState({
            isOpen: false,
            customer: null
          })}
          onSave={handleSaveCustomer}
        />
      )}

      {confirmState.isOpen && (
        <ConfirmModel
          isOpen={confirmState.isOpen}
          onClose={() => setConfirmState({
            isOpen: false,
            customer: null
          })}
          onConfirm={handleConfirmAction}
          variant={isReactivate ? 'success' : 'warning'}
          title={isReactivate ? 'Activate Customer' : 'Deactivate Customer'}
          description={
            confirmTarget
              ? isReactivate
                ? `Activate ${confirmTarget.name} (${confirmTarget.id}) account.`
                : `Deactivate ${confirmTarget.name} (${confirmTarget.id}). All financial, booking, and complaint records will be preserved.`
              : ''
          }
          confirmLabel={isReactivate ? 'Activate' : 'Deactivate'}
          showReasonInput
          reasonLabel="Audit Reason"
          reasonPlaceholder="e.g. Customer requested account deactivation"
        />
      )}
    </div>
  );
};

export default Customers;