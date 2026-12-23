export const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const daysLeft = (dateStr) => {
  if (!dateStr) return 999;
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - now) / 86400000);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const money = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const moneyCompact = (n) =>
  "₹ " + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const initialMedicines = [
  {
    id: 1,
    name: "Paracetamol 650mg",
    category: "Analgesic",
    type: "Tablet",
    form: "Tablet",
    strength: "650mg",
    batch: "PARA650-0524",
    rack: "A-12",
    stock: 120,
    min: 20,
    unitLabel: "strips",
    expiry: daysFromNow(25),
    purchase: 12.5,
    salePrice: 15,
    mrp: 25,
    packSize: "10 Tablets / Strip",
    hsnCode: "30049011",
    manufacturer: "Medico Labs Pvt.Ltd.",
    supplier: "Medico Labs",
    purchaseDate: "2026-05-01",
    invoiceNo: "INV-0524",
    description: "Analgesic and antipyretic tablet for fever and mild pain.",
    status: "In Stock",
    usageHistory: [
      { patient: "Ramesh kumar", uhid: "12345-1", reason: "Headache", qty: "2 Tablets", doctor: "Dr. Prasanth", date: "15 May 2025", invoice: "INV-1523" },
      { patient: "Suresh Babu", uhid: "12345-2", reason: "Fever", qty: "2 Tablets", doctor: "Dr. Faizul", date: "14 May 2025", invoice: "INV-1522" },
      { patient: "Harini", uhid: "12345-3", reason: "Cold", qty: "2 Tablets", doctor: "Dr. Karthick", date: "13 May 2025", invoice: "INV-1521" },
      { patient: "Karthick", uhid: "12345-4", reason: "Body Pain", qty: "2 Tablets", doctor: "Dr. Harini", date: "12 May 2025", invoice: "INV-1520" }
    ]
  },
  {
    id: 2,
    name: "Amoxicillin 500mg",
    category: "Antibiotic",
    type: "Capsule",
    form: "Capsule",
    strength: "500mg",
    batch: "AMX500-0424",
    rack: "B-10",
    stock: 35,
    min: 40,
    unitLabel: "caps",
    expiry: daysFromNow(15),
    purchase: 22,
    salePrice: 25,
    mrp: 38,
    packSize: "10 Capsules / Strip",
    hsnCode: "30041020",
    manufacturer: "Apex Pharma Ltd.",
    supplier: "Apex Pharma",
    purchaseDate: "2026-04-20",
    invoiceNo: "INV-0488",
    description: "Broad-spectrum penicillin antibiotic.",
    status: "Low Stock",
    usageHistory: [
      { patient: "Ramesh kumar", uhid: "12345-1", reason: "Infection", qty: "15 Capsules", doctor: "Dr. Prasanth", date: "20 May 2025", invoice: "INV-1001" },
      { patient: "Sita Lakshmi", uhid: "12346-2", reason: "Throat Pain", qty: "10 Capsules", doctor: "Dr. Karthick", date: "18 May 2025", invoice: "INV-1002" }
    ]
  },
  {
    id: 3,
    name: "Cetirizine 10mg",
    category: "Antihistamine",
    type: "Tablet",
    form: "Tablet",
    strength: "10mg",
    batch: "CET10-0324",
    rack: "C-15",
    stock: 8,
    min: 15,
    unitLabel: "strips",
    expiry: daysFromNow(9),
    purchase: 5,
    salePrice: 8,
    mrp: 12,
    packSize: "10 Tablets / Strip",
    hsnCode: "30049099",
    manufacturer: "Medico Labs Pvt.Ltd.",
    supplier: "Medico Labs",
    purchaseDate: "2026-03-14",
    invoiceNo: "INV-0392",
    description: "Non-drowsy antihistamine for allergy relief.",
    status: "Critical",
    usageHistory: [
      { patient: "Arun Prakash", uhid: "12347-3", reason: "Allergic Rhinitis", qty: "10 Tablets", doctor: "Dr. Faizul", date: "20 May 2025", invoice: "INV-1003" }
    ]
  },
  {
    id: 4,
    name: "Vitamin D3 60K",
    category: "Supplement",
    type: "Capsule",
    form: "Capsule",
    strength: "60K IU",
    batch: "VITD3-0424",
    rack: "D-12",
    stock: 70,
    min: 20,
    unitLabel: "strips",
    expiry: daysFromNow(51),
    purchase: 18,
    salePrice: 45,
    mrp: 55,
    packSize: "4 Capsules / Strip",
    hsnCode: "30045010",
    manufacturer: "HealthPlus Bio",
    supplier: "HealthPlus",
    purchaseDate: "2026-04-02",
    invoiceNo: "INV-0411",
    description: "Cholecalciferol weekly vitamin supplement.",
    status: "In Stock",
    usageHistory: []
  },
  {
    id: 5,
    name: "Ibuprofen 400mg",
    category: "Analgesic",
    type: "Tablet",
    form: "Tablet",
    strength: "400mg",
    batch: "IBU400-0125",
    rack: "A-08",
    stock: 18,
    min: 25,
    unitLabel: "strips",
    expiry: daysFromNow(70),
    purchase: 8,
    salePrice: 12,
    mrp: 18,
    packSize: "15 Tablets / Strip",
    hsnCode: "30049069",
    manufacturer: "Apex Pharma Ltd.",
    supplier: "Apex Pharma",
    purchaseDate: "2026-02-18",
    invoiceNo: "INV-0299",
    description: "NSAID anti-inflammatory analgesic.",
    status: "Low Stock",
    usageHistory: []
  },
  {
    id: 6,
    name: "Metformin 500mg",
    category: "Diabetes",
    type: "Tablet",
    form: "Tablet",
    strength: "500mg",
    batch: "MET500-0924",
    rack: "E-02",
    stock: 3,
    min: 20,
    unitLabel: "strips",
    expiry: daysFromNow(8),
    purchase: 9,
    salePrice: 14,
    mrp: 20,
    packSize: "10 Tablets / Strip",
    hsnCode: "30049085",
    manufacturer: "CureWell Remedies",
    supplier: "CureWell",
    purchaseDate: "2026-01-25",
    invoiceNo: "INV-0210",
    description: "Oral antihyperglycemic for Type 2 diabetes.",
    status: "Critical",
    usageHistory: []
  },
  {
    id: 7,
    name: "Cough Syrup 100ml",
    category: "Gastro",
    type: "Syrup",
    form: "Syrup",
    strength: "100ml",
    batch: "COU1810",
    rack: "A-15",
    stock: 120,
    min: 15,
    unitLabel: "Units",
    expiry: daysFromNow(580),
    purchase: 42,
    salePrice: 68,
    mrp: 80,
    packSize: "100 ml Bottle",
    hsnCode: "30049015",
    manufacturer: "HealthPlus Bio",
    supplier: "HealthPlus",
    purchaseDate: "2026-05-10",
    invoiceNo: "INV-0530",
    description: "Soothing expectorant cough syrup.",
    status: "In Stock",
    usageHistory: []
  },
  {
    id: 8,
    name: "Amoxicillin 250mg",
    category: "Antibiotic",
    type: "Syrup",
    form: "Bottle",
    strength: "250mg",
    batch: "AMX9044",
    rack: "B-05",
    stock: 30,
    min: 12,
    unitLabel: "Bottles",
    expiry: daysFromNow(7),
    purchase: 32,
    salePrice: 52,
    mrp: 65,
    packSize: "60 ml Suspension",
    hsnCode: "30041030",
    manufacturer: "Apex Pharma Ltd.",
    supplier: "Apex Pharma",
    purchaseDate: "2026-02-05",
    invoiceNo: "INV-0244",
    description: "Pediatric antibiotic oral suspension.",
    status: "In Stock",
    usageHistory: []
  },
  {
    id: 9,
    name: "Paracetamol 650 (Batch B)",
    category: "Analgesic",
    type: "Tablet",
    form: "Tablet",
    strength: "650mg",
    batch: "PCM7845",
    rack: "B-16",
    stock: 12,
    min: 10,
    unitLabel: "strips",
    expiry: daysFromNow(590),
    purchase: 12,
    salePrice: 15,
    mrp: 25,
    packSize: "10 Tablets / Strip",
    hsnCode: "30049011",
    manufacturer: "Medico Labs Pvt.Ltd.",
    supplier: "Medico Labs",
    purchaseDate: "2026-05-15",
    invoiceNo: "INV-0541",
    description: "Fresh stock batch for general ward dispensing.",
    status: "In Stock",
    usageHistory: []
  }
];

export const initialPrescriptions = [
  {
    id: "RX - 1001",
    dept: "IP",
    date: "20 May 2025",
    time: "10:00 Am",
    uhid: "12345-1",
    patient: "Ramesh Kumar",
    age: 34,
    gender: "Male",
    phone: "+91 98765 43210",
    address: "24 MG Road, Chennai",
    speciality: "Orthopedics",
    doctor: "Dr. Prasanth",
    consultationType: "In-Person",
    visitType: "Follow-up",
    amount: 450,
    status: "Completed",
    notes: "Take Paracetamol and Amoxicillin",
    avatarColor: "#14836f",
    items: [
      { name: "Paracetamol 650mg", form: "Tablet", strength: "650mg", qty: 10, unit: "Tablet", duration: "5 Days", dosage: "1-0-1 After Food", dispensed: true },
      { name: "Amoxicillin 500mg", form: "Capsule", strength: "500mg", qty: 15, unit: "Capsule", duration: "5 Days", dosage: "1-1-1 After Food", dispensed: false },
      { name: "Cetirizine 10mg", form: "Tablet", strength: "10mg", qty: 10, unit: "Capsule", duration: "5 Days", dosage: "0-0-1 Night", dispensed: true }
    ],
    previousPrescriptions: [
      { id: "RX - 1001", date: "10 May 2025", uhid: "12345-1", doctor: "Dr. Prasanth", amount: 1550, status: "Complete", notes: "Take Paracetamol and Amoxicillin" },
      { id: "RX - 1002", date: "05 May 2025", uhid: "12345-1", doctor: "Dr. Smith", amount: 950, status: "Complete", notes: "Take Paracetamol and Amoxicillin" }
    ]
  },
  {
    id: "RX - 1002",
    dept: "OP",
    date: "20 May 2025",
    time: "11:30 Am",
    uhid: "12346-2",
    patient: "Sita Lakshmi",
    age: 42,
    gender: "Female",
    phone: "+91 98401 22334",
    address: "12 Anna Nagar, Chennai",
    speciality: "Cardiology",
    doctor: "Dr. Karthick",
    consultationType: "OPD",
    visitType: "Regular",
    amount: 320,
    status: "Completed",
    notes: "After food",
    avatarColor: "#3182d2",
    items: [
      { name: "Metformin 500mg", form: "Tablet", strength: "500mg", qty: 10, unit: "Tablet", duration: "10 Days", dosage: "1-0-1 Before Food", dispensed: true }
    ],
    previousPrescriptions: []
  },
  {
    id: "RX - 1003",
    dept: "OP",
    date: "20 May 2025",
    time: "01:15 Pm",
    uhid: "12347-3",
    patient: "Arun Prakash",
    age: 29,
    gender: "Male",
    phone: "+91 97890 11223",
    address: "8 Adyar Main St, Chennai",
    speciality: "Pediatrics",
    doctor: "Dr. Faizul",
    consultationType: "OPD",
    visitType: "New Visit",
    amount: 780,
    status: "Pending",
    notes: "Review in 5 days",
    avatarColor: "#7661c8",
    items: [
      { name: "Cetirizine 10mg", form: "Tablet", strength: "10mg", qty: 10, unit: "Tablet", duration: "5 Days", dosage: "0-0-1 Night", dispensed: false },
      { name: "Paracetamol 650mg", form: "Tablet", strength: "650mg", qty: 6, unit: "Tablet", duration: "3 Days", dosage: "SOS Fever", dispensed: false }
    ],
    previousPrescriptions: []
  },
  {
    id: "RX - 1004",
    dept: "IP",
    date: "19 May 2025",
    time: "01:45 Pm",
    uhid: "12348-4",
    patient: "Meena Devi",
    age: 51,
    gender: "Female",
    phone: "+91 94440 55667",
    address: "55 Velachery, Chennai",
    speciality: "Radiology",
    doctor: "Dr. Emman",
    consultationType: "IPD",
    visitType: "Regular",
    amount: 215,
    status: "Complete",
    notes: "Continue hydration",
    avatarColor: "#e99816",
    items: [
      { name: "Vitamin D3 60K", form: "Capsule", strength: "60K IU", qty: 4, unit: "Capsule", duration: "4 Weeks", dosage: "Weekly Once", dispensed: true }
    ],
    previousPrescriptions: []
  },
  {
    id: "RX - 1005",
    dept: "IP",
    date: "19 May 2025",
    time: "01:50 Pm",
    uhid: "12349-5",
    patient: "Karthick",
    age: 38,
    gender: "Male",
    phone: "+91 99621 77889",
    address: "19 T Nagar, Chennai",
    speciality: "Cardiology",
    doctor: "Dr. Logesh",
    consultationType: "IPD",
    visitType: "Follow-up",
    amount: 670,
    status: "Pending",
    notes: "Monitor blood pressure",
    avatarColor: "#23964c",
    items: [
      { name: "Ibuprofen 400mg", form: "Tablet", strength: "400mg", qty: 8, unit: "Tablet", duration: "4 Days", dosage: "1-0-1 After Food", dispensed: false }
    ],
    previousPrescriptions: []
  },
  {
    id: "RX - 1006",
    dept: "OP",
    date: "18 May 2025",
    time: "04:10 Pm",
    uhid: "12350-6",
    patient: "Emma Wilson",
    age: 31,
    gender: "Female",
    phone: "+91 98412 33445",
    address: "77 Boat Club Rd, Chennai",
    speciality: "General",
    doctor: "Dr. Arun",
    consultationType: "OPD",
    visitType: "New Visit",
    amount: 420,
    status: "Complete",
    notes: "Take with warm water",
    avatarColor: "#d65b82",
    items: [
      { name: "Paracetamol 650mg", form: "Tablet", strength: "650mg", qty: 10, unit: "Tablet", duration: "5 Days", dosage: "1-0-1", dispensed: true }
    ],
    previousPrescriptions: []
  }
];

export const initialPurchases = [
  {
    id: "PO-2026-001",
    pharmacyType: "OP Pharmacy",
    supplier: "Med plus Distributor",
    medicine: "Paracetamol 650mg",
    medicineType: "Tablet",
    batch: "pcm-2501",
    qty: 500,
    unitPrice: 12.5,
    date: "06/05/2026",
    time: "10:00 AM",
    expiry: "2027-05-06",
    items: 1,
    total: 6250,
    status: "Received",
    lineItems: [
      { name: "Paracetamol 650mg", batch: "pcm-2501", expiry: "2027-05-06", price: 12.5, qty: 500, unit: "Strip", tax: 5 }
    ]
  },
  {
    id: "PO-2026-002",
    pharmacyType: "IP Pharmacy",
    supplier: "Apollo Distributor",
    medicine: "Insulin",
    medicineType: "Glargine",
    batch: "Bdm-2501",
    qty: 50,
    unitPrice: 320,
    date: "06/05/2026",
    time: "10:00 AM",
    expiry: "2027-05-06",
    items: 1,
    total: 16000,
    status: "Received",
    lineItems: []
  },
  {
    id: "PO-2026-003",
    pharmacyType: "OP Pharmacy",
    supplier: "Thulasi Distributor",
    medicine: "Amoxicillin 250mg",
    medicineType: "Tablet",
    batch: "Amx-2501",
    qty: 110,
    unitPrice: 18,
    date: "06/05/2026",
    time: "10:00 AM",
    expiry: "2027-05-06",
    items: 1,
    total: 1980,
    status: "Received",
    lineItems: []
  },
  {
    id: "PO-2026-004",
    pharmacyType: "OP Pharmacy",
    supplier: "Med plus Distributor",
    medicine: "Dolo 650mg",
    medicineType: "Tablet",
    batch: "Dcm-2501",
    qty: 400,
    unitPrice: 14,
    date: "06/05/2026",
    time: "10:00 AM",
    expiry: "2027-05-06",
    items: 1,
    total: 5600,
    status: "Received",
    lineItems: []
  },
  {
    id: "PO-2026-005",
    pharmacyType: "OP Pharmacy",
    supplier: "Net Meds Distributor",
    medicine: "Cofsils 100ml",
    medicineType: "Syrup",
    batch: "Cof-2501",
    qty: 80,
    unitPrice: 45,
    date: "06/05/2026",
    time: "10:00 AM",
    expiry: "2027-05-06",
    items: 1,
    total: 3600,
    status: "Received",
    lineItems: []
  }
];

const todayLabel = new Date().toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric"
});

export const initialBills = [
  { id: "INV-1001", patient: "Rameshkumar", uhid: "12345-1", date: todayLabel, time: "10:30 AM", total: 450, status: "Paid", items: [{ name: "Paracetamol 650mg", qty: 10, price: 12.5, discount: 0 }] },
  { id: "INV-1002", patient: "Sita Lakshmi", uhid: "12346-2", date: todayLabel, time: "10:15 AM", total: 320, status: "Paid", items: [] },
  { id: "INV-1003", patient: "Arun", uhid: "12347-3", date: todayLabel, time: "09:45 AM", total: 780, status: "Paid", items: [] },
  { id: "INV-1004", patient: "Alex", uhid: "12348-4", date: todayLabel, time: "09:20 AM", total: 215, status: "Pending", items: [] },
  { id: "INV-1005", patient: "Meena devi", uhid: "12349-5", date: todayLabel, time: "09:10 AM", total: 670, status: "Paid", items: [] }
];

export const salesChartData = [
  { day: "Mon", v: 10000, p: 14000 },
  { day: "Tue", v: 20000, p: 19000 },
  { day: "Wed", v: 26000, p: 24000 },
  { day: "Thu", v: 33000, p: 22000 },
  { day: "Fri", v: 41000, p: 31000 },
  { day: "Sat", v: 31000, p: 27000 },
  { day: "Sun", v: 28500, p: 29500 }
];

export const medicineReportData = [
  { day: "Sun", v: 21 },
  { day: "Mon", v: 38 },
  { day: "Tue", v: 49 },
  { day: "Wed", v: 63 },
  { day: "Thu", v: 76 },
  { day: "Fri", v: 72 },
  { day: "Sat", v: 62 }
];
