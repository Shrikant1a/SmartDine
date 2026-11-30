import type { Language } from "@/lib/i18n/customer";

export interface AdminTranslations {
  overview: string;
  orders: string;
  kitchenDisplay: string;
  waiterPortal: string;
  menuItems: string;
  categories: string;
  tablesQr: string;
  staff: string;
  customers: string;
  reports: string;
  feedback: string;
  settings: string;
  adminTitle: string;
  restaurantConsole: string;
  liveConsole: string;
  refresh: string;
  notifications: string;
  activeLast20Min: string;
  clearAll: string;
  noNotifications: string;
  noNotificationsSub: string;
  expiresIn: string;
  signOut: string;
  dashboardOverview: string;
  dashboardDesc: string;
  todaySales: string;
  todayOrdersTitle: string;
  todayPendingOrders: string;
  todayCompletedOrders: string;
  todayAvgOrderValue: string;
  todayCancelled: string;
  todayServed: string;
  todayPaid: string;
  totalOrders30d: string;
  pendingOrders: string;
  completedOrders: string;
  avgOrderValue: string;
  ordersToday: string;
  cancelled: string;
  activeKitchenReady: string;
  servedToGuests: string;
  paid: string;
  openKitchenDisplay: string;
  kitchenSubtitle: string;
  openWaiterPortal: string;
  waiterSubtitle: string;
  dailySales7d: string;
  weeklySales4w: string;
  downloadDailyExcel: string;
  dailyReportTitle: string;
  dailyReportDesc: string;
  downloadDailyExcelBtn: string;
  revenue: string;
  topDishes: string;
  ordersManagement: string;
  ordersDesc: string;
  searchOrdersPlaceholder: string;
  allOrderStatuses: string;
  allPaymentStatuses: string;
  statusNew: string;
  statusPreparing: string;
  statusReady: string;
  statusServed: string;
  statusCancelled: string;
  paymentPending: string;
  paymentPaid: string;
  paymentFailed: string;
  paymentRefunded: string;
  table: string;
  guest: string;
  time: string;
  items: string;
  total: string;
  payment: string;
  actions: string;
  noOrdersFound: string;
  orderDetails: string;
  markPaidCash: string;
  refundOrder: string;
  cancelOrder: string;
  menuTitle: string;
  menuDesc: string;
  addNewItem: string;
  allCategories: string;
  searchMenuPlaceholder: string;
  vegOnly: string;
  nonVegOnly: string;
  basePrice: string;
  gstPercent: string;
  variants: string;
  addons: string;
  stock: string;
  inStock: string;
  outOfStock: string;
  available: string;
  unavailable: string;
  edit: string;
  saveItem: string;
  cancel: string;
  categoriesTitle: string;
  categoriesDesc: string;
  addNewCategory: string;
  categoryName: string;
  displayOrder: string;
  tablesTitle: string;
  tablesDesc: string;
  addNewTable: string;
  tableNumber: string;
  capacity: string;
  downloadQr: string;
  printQr: string;
  regenerateQr: string;
  staffTitle: string;
  staffDesc: string;
  addNewStaff: string;
  staffName: string;
  role: string;
  phone: string;
  active: string;
  inactive: string;
  settingsTitle: string;
  settingsDesc: string;
  saveSettings: string;
  restaurantName: string;
  address: string;
  defaultGst: string;
  serviceCharge: string;
  wifiSsid: string;
  wifiPassword: string;
  googleReviewUrl: string;
  ownerWhatsapp: string;
  kitchenWhatsapp: string;
  restaurantOpenStatus: string;
  feedbackTitle: string;
  feedbackDesc: string;
}

export const ADMIN_TRANSLATIONS: Record<Language, AdminTranslations> = {
  en: {
    overview: "Overview",
    orders: "Orders",
    kitchenDisplay: "Kitchen Display",
    waiterPortal: "Waiter Portal",
    menuItems: "Menu Items",
    categories: "Categories",
    tablesQr: "Tables & QR",
    staff: "Staff",
    customers: "Customers (CRM)",
    reports: "Reports",
    feedback: "Feedback",
    settings: "Settings",
    adminTitle: "SmartDine Admin",
    restaurantConsole: "Restaurant Console",
    liveConsole: "Live Restaurant Console",
    signOut: "Sign Out",
    refresh: "Refresh",
    notifications: "Notifications",
    activeLast20Min: "Last 20 minutes",
    clearAll: "Clear All",
    noNotifications: "No notifications in the last 20 minutes",
    noNotificationsSub: "New orders and service requests will appear here automatically.",
    expiresIn: "expires in",
    dashboardOverview: "Dashboard Overview",
    dashboardDesc: "Live sales, order counts, popular dishes, and payment summary from PostgreSQL.",
    todaySales: "Today's Sales",
    todayOrdersTitle: "Today's Orders",
    todayPendingOrders: "Today's Pending Orders",
    todayCompletedOrders: "Today's Completed Orders",
    todayAvgOrderValue: "Today's Avg Order Value",
    todayCancelled: "cancelled today",
    todayServed: "Served today",
    todayPaid: "Today's Paid",
    totalOrders30d: "Total Orders (30d)",
    pendingOrders: "Pending Orders",
    completedOrders: "Completed Orders",
    avgOrderValue: "Avg Order Value",
    ordersToday: "orders today",
    cancelled: "cancelled",
    activeKitchenReady: "Active in kitchen / ready",
    servedToGuests: "Served to guests",
    paid: "Paid",
    openKitchenDisplay: "Open Kitchen Display",
    kitchenSubtitle: "Live station view with sound alerts",
    openWaiterPortal: "Open Waiter Portal",
    waiterSubtitle: "Service requests and payment collection",
    dailySales7d: "Daily Sales (Last 7 Days)",
    weeklySales4w: "Weekly Sales Trend (Last 4 Weeks)",
    downloadDailyExcel: "Daily Excel Report",
    dailyReportTitle: "Daily Performance Report",
    dailyReportDesc: "Download complete day-wise Excel data: daily revenue, completed, pending, and cancelled orders.",
    downloadDailyExcelBtn: "Download Daily Excel (.csv)",
    revenue: "Revenue",
    topDishes: "Top Selling Dishes",
    ordersManagement: "Order Management",
    ordersDesc: "Inspect all orders, filter by status or payment, settle cash/counter payments, and view item snapshots.",
    searchOrdersPlaceholder: "Search order #, table, guest...",
    allOrderStatuses: "All Order Statuses",
    allPaymentStatuses: "All Payment Statuses",
    statusNew: "New",
    statusPreparing: "Preparing",
    statusReady: "Ready",
    statusServed: "Served",
    statusCancelled: "Cancelled",
    paymentPending: "Pending",
    paymentPaid: "Paid",
    paymentFailed: "Failed",
    paymentRefunded: "Refunded",
    table: "Table",
    guest: "Guest",
    time: "Time",
    items: "Items",
    total: "Total",
    payment: "Payment",
    actions: "Actions",
    noOrdersFound: "No orders found matching the filter.",
    orderDetails: "Order Details",
    markPaidCash: "Record Cash Payment",
    refundOrder: "Refund Order",
    cancelOrder: "Cancel Order",
    menuTitle: "Menu Items",
    menuDesc: "Add, edit, change price, toggle availability, and configure add-ons or sizes.",
    addNewItem: "+ Add Item",
    allCategories: "All Categories",
    searchMenuPlaceholder: "Search dishes, ingredients...",
    vegOnly: "Veg Only",
    nonVegOnly: "Non-Veg Only",
    basePrice: "Base Price",
    gstPercent: "GST %",
    variants: "Variants / Sizes",
    addons: "Add-ons",
    stock: "Stock",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    available: "Available",
    unavailable: "Unavailable",
    edit: "Edit",
    saveItem: "Save Item",
    cancel: "Cancel",
    categoriesTitle: "Categories Management",
    categoriesDesc: "Organize your menu into appetizers, mains, beverages, desserts, etc.",
    addNewCategory: "+ Add Category",
    categoryName: "Category Name",
    displayOrder: "Display Order",
    tablesTitle: "Tables & QR Codes",
    tablesDesc: "Manage dining tables, print QR codes, and generate verified session tokens.",
    addNewTable: "+ Add Table",
    tableNumber: "Table Number",
    capacity: "Capacity",
    downloadQr: "Download QR",
    printQr: "Print QR Code",
    regenerateQr: "Regenerate QR",
    staffTitle: "Staff Management",
    staffDesc: "Manage owners, managers, kitchen staff, and waiters.",
    addNewStaff: "+ Add Staff Member",
    staffName: "Staff Name",
    role: "Role",
    phone: "Phone",
    active: "Active",
    inactive: "Inactive",
    settingsTitle: "Restaurant Settings",
    settingsDesc: "Configure restaurant branding, taxes, guest Wi-Fi, WhatsApp recipients, and Google Review URL.",
    saveSettings: "Save Settings",
    restaurantName: "Restaurant Name",
    address: "Address",
    defaultGst: "Default GST %",
    serviceCharge: "Service Charge %",
    wifiSsid: "Wi-Fi Name (SSID)",
    wifiPassword: "Wi-Fi Password",
    googleReviewUrl: "Google Review URL",
    ownerWhatsapp: "Owner WhatsApp",
    kitchenWhatsapp: "Kitchen WhatsApp",
    restaurantOpenStatus: "Restaurant is currently open",
    feedbackTitle: "Guest Feedback & Reviews",
    feedbackDesc: "Read customer ratings and dining reviews submitted from table QR sessions.",
  },
  mr: {
    overview: "डॅशबोर्ड",
    orders: "ऑर्डर्स",
    kitchenDisplay: "किचन डिस्प्ले",
    waiterPortal: "वेटर पोर्टल",
    menuItems: "मेनू पदार्थ",
    categories: "कॅटेगरी",
    tablesQr: "टेबल्स आणि QR",
    staff: "कर्मचारी",
    customers: "ग्राहक (CRM)",
    reports: "अहवाल",
    feedback: "अभिप्राय",
    settings: "सेटिंग्ज",
    adminTitle: "SmartDine ॲडमिन",
    restaurantConsole: "रेस्टॉरंट कन्सोल",
    liveConsole: "थेट रेस्टॉरंट कन्सोल",
    signOut: "बाहेर पडा",
    refresh: "रिफ्रेश करा",
    notifications: "सूचना",
    activeLast20Min: "मागील २० मिनिटे",
    clearAll: "सर्व साफ करा",
    noNotifications: "मागील २० मिनिटांत कोणतीही सूचना नाही",
    noNotificationsSub: "नवीन ऑर्डर्स आणि टेबल सेवा विनंत्या येथे आपोआप दिसतील.",
    expiresIn: "उरलेली वेळ",
    dashboardOverview: "डॅशबोर्ड सारांश",
    dashboardDesc: "थेट विक्री, ऑर्डर संख्या, लोकप्रिय पदार्थ आणि पेमेंट सारांश.",
    todaySales: "आजची विक्री",
    todayOrdersTitle: "आजच्या ऑर्डर्स",
    todayPendingOrders: "आजच्या प्रलंबित ऑर्डर्स",
    todayCompletedOrders: "आजच्या पूर्ण ऑर्डर्स",
    todayAvgOrderValue: "आजचे सरासरी मूल्य",
    todayCancelled: "आज रद्द",
    todayServed: "आज सर्व्ह केलेल्या",
    todayPaid: "आजचे भरलेले",
    totalOrders30d: "एकूण ऑर्डर्स (३० दिवस)",
    pendingOrders: "प्रलंबित ऑर्डर्स",
    completedOrders: "पूर्ण झालेल्या ऑर्डर्स",
    avgOrderValue: "सरासरी ऑर्डर मूल्य",
    ordersToday: "आजच्या ऑर्डर्स",
    cancelled: "रद्द",
    activeKitchenReady: "किचनमध्ये सक्रिय / तयार",
    servedToGuests: "ग्राहकांना दिली गेली",
    paid: "भरलेले",
    openKitchenDisplay: "किचन डिस्प्ले उघडा",
    kitchenSubtitle: "ऑडिओ अलर्टसह थेट किचन ऑर्डर स्क्रीन",
    openWaiterPortal: "वेटर पोर्टल उघडा",
    waiterSubtitle: "टेबल कॉल्स आणि रोख पेमेंट वसुली",
    dailySales7d: "दैनिक विक्री (मागील ७ दिवस)",
    weeklySales4w: "साप्ताहिक विक्री कल (मागील ४ आठवडे)",
    downloadDailyExcel: "दैनिक एक्सेल अहवाल",
    dailyReportTitle: "दैनिक विक्री व ऑर्डर अहवाल",
    dailyReportDesc: "दररोजची विक्री, पूर्ण, प्रलंबित आणि रद्द केलेल्या ऑर्डर्सचा संपूर्ण एक्सेल तपशील.",
    downloadDailyExcelBtn: "दैनिक एक्सेल डाउनलोड करा (.csv)",
    revenue: "महसूल",
    topDishes: "सर्वाधिक विकले जाणारे पदार्थ",
    ordersManagement: "ऑर्डर व्यवस्थापन",
    ordersDesc: "सर्व ऑर्डर्स तपासा, स्थितीनुसार फिल्टर करा, रोख पेमेंट नोंदवा आणि तपशील पहा.",
    searchOrdersPlaceholder: "ऑर्डर #, टेबल, ग्राहक शोधा...",
    allOrderStatuses: "सर्व ऑर्डर स्थिती",
    allPaymentStatuses: "सर्व पेमेंट स्थिती",
    statusNew: "नवीन",
    statusPreparing: "तयार होत आहे",
    statusReady: "तयार आहे",
    statusServed: "दिली गेली",
    statusCancelled: "रद्द झाली",
    paymentPending: "बाकी",
    paymentPaid: "भरले",
    paymentFailed: "अयशस्वी",
    paymentRefunded: "रिफंड केले",
    table: "टेबल",
    guest: "ग्राहक",
    time: "वेळ",
    items: "पदार्थ",
    total: "एकूण रक्कम",
    payment: "पेमेंट",
    actions: "कृती",
    noOrdersFound: "या फिल्टरनुसार कोणतीही ऑर्डर आढळली नाही.",
    orderDetails: "ऑर्डर तपशील",
    markPaidCash: "रोख पेमेंट नोंदवा",
    refundOrder: "ऑर्डर रिफंड करा",
    cancelOrder: "ऑर्डर रद्द करा",
    menuTitle: "मेनू पदार्थ व्यवस्थापन",
    menuDesc: "नवीन पदार्थ जोडा, किंमत बदला, उपलब्धता चालू/बंद करा आणि आकार ठरवा.",
    addNewItem: "+ नवीन पदार्थ जोडा",
    allCategories: "सर्व कॅटेगरी",
    searchMenuPlaceholder: "पदार्थ, घटक शोधा...",
    vegOnly: "फक्त शाकाहारी",
    nonVegOnly: "फक्त मांसाहारी",
    basePrice: "मूळ किंमत",
    gstPercent: "GST %",
    variants: "आकार / प्रकार",
    addons: "अतिरिक्त ॲड-ऑन्स",
    stock: "स्टॉक",
    inStock: "स्टॉकमध्ये उपलब्ध",
    outOfStock: "संपले (Out of Stock)",
    available: "उपलब्ध",
    unavailable: "अनुपलब्ध",
    edit: "संपादित करा",
    saveItem: "पदार्थ सेव्ह करा",
    cancel: "रद्द करा",
    categoriesTitle: "कॅटेगरी व्यवस्थापन",
    categoriesDesc: "आपला मेनू स्टार्टर्स, मेन कोर्स, पेये आणि मिष्टान्नांमध्ये विभागून ठेवा.",
    addNewCategory: "+ नवीन कॅटेगरी जोडा",
    categoryName: "कॅटेगरीचे नाव",
    displayOrder: "क्रमवारी",
    tablesTitle: "टेबल्स आणि QR कोड",
    tablesDesc: "डाइनिंग टेबल्स व्यवस्थापित करा, QR कोड प्रिंट करा आणि नवीन टोकन जनरेट करा.",
    addNewTable: "+ नवीन टेबल जोडा",
    tableNumber: "टेबल क्रमांक",
    capacity: "क्षमता",
    downloadQr: "QR डाउनलोड करा",
    printQr: "QR कोड प्रिंट करा",
    regenerateQr: "नवीन QR कोड तयार करा",
    staffTitle: "कर्मचारी व्यवस्थापन",
    staffDesc: "मालक, व्यवस्थापक, शेफ आणि वेटर कर्मचाऱ्यांची खाती व्यवस्थापित करा.",
    addNewStaff: "+ नवीन कर्मचारी जोडा",
    staffName: "कर्मचाऱ्याचे नाव",
    role: "भूमिका (Role)",
    phone: "मोबाईल नंबर",
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    settingsTitle: "रेस्टॉरंट सेटिंग्ज",
    settingsDesc: "रेस्टॉरंट नाव, पत्ते, कर, अतिथी वाय-फाय, व्हॉट्सॲप नंबर आणि गुगल रिव्ह्यू लिंक सेट करा.",
    saveSettings: "सेटिंग्ज सेव्ह करा",
    restaurantName: "रेस्टॉरंटचे नाव",
    address: "पत्ता",
    defaultGst: "डिफॉल्ट GST %",
    serviceCharge: "सेवा शुल्क (Service Charge) %",
    wifiSsid: "वाय-फाय नाव (SSID)",
    wifiPassword: "वाय-फाय पासवर्ड",
    googleReviewUrl: "गुगल रिव्ह्यू लिंक",
    ownerWhatsapp: "मालकाचा व्हॉट्सॲप नंबर",
    kitchenWhatsapp: "किचन व्हॉट्सॲप नंबर",
    restaurantOpenStatus: "रेस्टॉरंट सध्या सुरू आहे",
    feedbackTitle: "ग्राहकांचे अभिप्राय",
    feedbackDesc: "टेबल QR कोडद्वारे ग्राहकांनी दिलेले ५-स्टार रेटिंग आणि परीक्षणे पहा.",
  },
};
