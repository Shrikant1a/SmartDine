export type Language = "en" | "mr";

export interface CustomerTranslations {
  menu: string;
  cart: string;
  track: string;
  bill: string;
  service: string;
  searchPlaceholder: string;
  vegOnly: string;
  nonVegOnly: string;
  allDishes: string;
  soldOut: string;
  add: string;
  added: string;
  from: string;
  customizable: string;
  table: string;
  kitchenClosed: string;
  callWaiter: string;
  waiterNotified: string;
  wifi: string;
  wifiCredentials: string;
  yourCart: string;
  cartEmpty: string;
  cartEmptyDesc: string;
  backToMenu: string;
  placeOrder: string;
  proceedToCheckout: string;
  subtotal: string;
  taxGst: string;
  serviceCharge: string;
  grandTotal: string;
  specialInstructions: string;
  notePlaceholder: string;
  item: string;
  items: string;
  activeOrders: string;
  noActiveOrders: string;
  noActiveOrdersDesc: string;
  orderPlaced: string;
  preparing: string;
  ready: string;
  served: string;
  cancelled: string;
  orderNumber: string;
  itemsOrdered: string;
  tableBill: string;
  noBill: string;
  noBillDesc: string;
  requestBill: string;
  billRequested: string;
  paid: string;
  pendingPayment: string;
  serviceMenu: string;
  serviceMenuDesc: string;
  requestWater: string;
  requestCutlery: string;
  cleanTable: string;
  otherRequest: string;
  customNotePlaceholder: string;
  sendRequest: string;
  requestSent: string;
  refresh: string;
  liveStatus: string;
  close: string;
  billSettled: string;
  billSettledDesc: string;
  startNewOrder: string;
  payOnline: string;
  openingMenu: string;
  welcomeToTable: string;
  tapToEnter: string;
  digitalMenu: string;
  welcomeVoiceTitle: string;
  welcomeVoiceDesc: string;
  tapToListenVoice: string;
  playingAshokSarafVoice: string;
  listenAshokSarafVoice: string;
  selectVariant: string;
  optionalAddons: string;
  chefsPick: string;
  addToOrder: string;
  updateItem: string;
  unavailable: string;
  total: string;
  checkoutTitle: string;
  paymentMethod: string;
  payAtCounterCash: string;
  payOnlineUpi: string;
  yourDetails: string;
  yourDetailsSubtitle: string;
  name: string;
  namePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  checkoutNotePlaceholder: string;
  privacyNote: string;
  whatsappBillUpdates: string;
  placingOrder: string;
  confirmOrder: string;
  orderStatus: string;
  orderReceived: string;
  orderTrackerDesc: string;
  reviewTitle: string;
  reviewDesc: string;
  yourFeedback: string;
  feedbackPlaceholder: string;
  submitReview: string;
  reviewSubmitted: string;
  rateOnGoogle: string;
}

export const CUSTOMER_TRANSLATIONS: Record<Language, CustomerTranslations> = {
  en: {
    menu: "Menu",
    cart: "Cart",
    track: "Track",
    bill: "Bill",
    service: "Service",
    searchPlaceholder: "Search dishes, pizza, tikka...",
    vegOnly: "Veg",
    nonVegOnly: "Non-Veg",
    allDishes: "All Dishes",
    soldOut: "Sold Out",
    add: "+ Add",
    added: "Added to cart",
    from: "From",
    customizable: "Customizable",
    table: "Table",
    kitchenClosed: "Kitchen Closed",
    callWaiter: "Call Waiter",
    waiterNotified: "Waiter Notified",
    wifi: "Wi-Fi",
    wifiCredentials: "Wi-Fi Details",
    yourCart: "Your Cart",
    cartEmpty: "Your cart is empty",
    cartEmptyDesc: "Browse the menu and add dishes to start your order.",
    backToMenu: "Back to Menu",
    placeOrder: "Place Order",
    proceedToCheckout: "Proceed to Checkout",
    subtotal: "Subtotal",
    taxGst: "Taxes & GST",
    serviceCharge: "Service Charge",
    grandTotal: "Grand Total",
    specialInstructions: "Special Instructions",
    notePlaceholder: "e.g., Less spicy, extra sauce...",
    item: "item",
    items: "items",
    activeOrders: "Live Orders",
    noActiveOrders: "No active orders yet",
    noActiveOrdersDesc: "Add items from the menu and place your order to track its live progress here.",
    orderPlaced: "Order Placed",
    preparing: "Preparing",
    ready: "Ready",
    served: "Served",
    cancelled: "Cancelled",
    orderNumber: "Order",
    itemsOrdered: "Dishes Ordered",
    tableBill: "Table Bill",
    noBill: "No active bill",
    noBillDesc: "Orders placed from your table will automatically show here itemized.",
    requestBill: "Request Bill / Pay",
    billRequested: "Bill requested! Staff has been notified.",
    paid: "Paid",
    pendingPayment: "Payment Due",
    serviceMenu: "Quick Service",
    serviceMenuDesc: "Select an option below to notify your server immediately.",
    requestWater: "Request Water",
    requestCutlery: "Request Cutlery / Napkins",
    cleanTable: "Clean Table",
    otherRequest: "Other Request",
    customNotePlaceholder: "Tell us what you need...",
    sendRequest: "Send Request",
    requestSent: "Request sent to staff!",
    refresh: "Refresh",
    liveStatus: "Live Updates",
    close: "Close",
    billSettled: "Bill Settled Successfully",
    billSettledDesc: "Thank you for dining with us! All orders for this table have been paid and the QR session is clear.",
    startNewOrder: "Start New Order",
    payOnline: "Pay Online (UPI / Card)",
    openingMenu: "Opening Digital Menu...",
    welcomeToTable: "Welcome to Table",
    tapToEnter: "Tap anywhere to view menu",
    digitalMenu: "Digital Menu",
    welcomeVoiceTitle: "Welcome to Dhamalwadi!",
    welcomeVoiceDesc: "Ashok Saraf Style Voice Greeting",
    tapToListenVoice: "Tap to listen Ashok Saraf greeting",
    playingAshokSarafVoice: "Playing Dhamalwadi greeting...",
    listenAshokSarafVoice: "Dhamalwadi Voice",
    selectVariant: "Select Size / Variant",
    optionalAddons: "Optional Add-ons",
    chefsPick: "Chef's Pick",
    addToOrder: "Add to Order",
    updateItem: "Update Item",
    unavailable: "Unavailable",
    total: "Total",
    checkoutTitle: "Checkout & Place Order",
    paymentMethod: "Payment Method",
    payAtCounterCash: "Cash / Pay at Counter",
    payOnlineUpi: "Online Payment (UPI, Cards)",
    yourDetails: "Almost There! 🍽️",
    yourDetailsSubtitle:
      "Please share your details below so we can confirm your order and serve you better.",
    name: "Your Name",
    namePlaceholder: "Enter your full name",
    phone: "Phone Number",
    phonePlaceholder: "Enter your 10-digit mobile number",
    checkoutNotePlaceholder:
      "Any special requests? (e.g., less spicy, extra sauce, no onion)",
    privacyNote: "Your information is used only for order-related communication.",
    whatsappBillUpdates: "Send bill & updates on WhatsApp",
    placingOrder: "Placing Order...",
    confirmOrder: "Confirm & Place Order",
    orderStatus: "Order Status",
    orderReceived: "Order Received",
    orderTrackerDesc: "Live tracking for your table order",
    reviewTitle: "Rate Your Dining Experience",
    reviewDesc: "How was the food and service today?",
    yourFeedback: "Your Feedback (Optional)",
    feedbackPlaceholder: "Tell us what you loved or how we can improve...",
    submitReview: "Submit Review",
    reviewSubmitted: "Thank You for Your Feedback!",
    rateOnGoogle: "Rate us on Google",
  },
  mr: {
    menu: "मेनू",
    cart: "कार्ट",
    track: "ट्रॅक",
    bill: "बिल",
    service: "सेवा",
    searchPlaceholder: "पदार्थ, पिझ्झा, टिक्का शोधा...",
    vegOnly: "शाकाहारी",
    nonVegOnly: "मांसाहारी",
    allDishes: "सर्व पदार्थ",
    soldOut: "संपले",
    add: "+ जोडा",
    added: "कार्टमध्ये जोडले",
    from: "किंमत",
    customizable: "पर्याय उपलब्ध",
    table: "टेबल",
    kitchenClosed: "किचन बंद आहे",
    callWaiter: "वेटर बोलवा",
    waiterNotified: "वेटरला कळवले आहे",
    wifi: "वाय-फाय",
    wifiCredentials: "वाय-फाय तपशील",
    yourCart: "तुमची कार्ट",
    cartEmpty: "तुमची कार्ट रिकामी आहे",
    cartEmptyDesc: "मेनूमधून पदार्थ निवडा आणि ऑर्डर सुरू करा.",
    backToMenu: "मेनूकडे परत जा",
    placeOrder: "ऑर्डर द्या",
    proceedToCheckout: "ऑर्डर पूर्ण करा",
    subtotal: "उपएकूण",
    taxGst: "कर आणि जीएसटी",
    serviceCharge: "सेवा शुल्क",
    grandTotal: "एकूण रक्कम",
    specialInstructions: "विशेष सूचना",
    notePlaceholder: "उदा. कमी तिखट, जास्तीचे नॅपकिन्स...",
    item: "पदार्थ",
    items: "पदार्थ",
    activeOrders: "सक्रिय ऑर्डर्स",
    noActiveOrders: "अजून कोणतीही ऑर्डर नाही",
    noActiveOrdersDesc: "मेनूमधून ऑर्डर दिल्यानंतर येथे तिची थेट स्थिती दिसेल.",
    orderPlaced: "ऑर्डर स्वीकारली",
    preparing: "तयार होत आहे",
    ready: "तयार आहे",
    served: "दिली गेली",
    cancelled: "रद्द झाली",
    orderNumber: "ऑर्डर",
    itemsOrdered: "मागवलेले पदार्थ",
    tableBill: "टेबल बिल",
    noBill: "सध्या कोणतेही बिल नाही",
    noBillDesc: "तुमच्या टेबलच्या ऑर्डर्स येथे तपशीलवार दिसतील.",
    requestBill: "बिल मागा / पैसे द्या",
    billRequested: "बिल मागवले आहे! कर्मचारी बिल घेऊन येतील.",
    paid: "भरले",
    pendingPayment: "बाकी रक्कम",
    serviceMenu: "त्वरित सेवा",
    serviceMenuDesc: "त्वरित वेटरला कळवण्यासाठी खालील पर्याय निवडा.",
    requestWater: "पाणी हवे आहे",
    requestCutlery: "चमचे / नॅपकिन्स हवे आहेत",
    cleanTable: "टेबल स्वच्छ करा",
    otherRequest: "इतर विनंती",
    customNotePlaceholder: "तुम्हाला काय हवे आहे ते लिहा...",
    sendRequest: "विनंती पाठवा",
    requestSent: "कर्मचाऱ्यांना विनंती पाठवली आहे!",
    refresh: "रिफ्रेश",
    liveStatus: "थेट अपडेट",
    close: "बंद करा",
    billSettled: "बिल यशस्वीरित्या भरले गेले",
    billSettledDesc: "आमच्याकडे जेवणाचा आनंद घेतल्याबद्दल धन्यवाद! या टेबलचे सर्व बिल भरले आहे आणि इतिहास क्लिअर झाला आहे.",
    startNewOrder: "नवीन ऑर्डर सुरू करा",
    payOnline: "ऑनलाइन पैसे द्या (UPI / कार्ड)",
    openingMenu: "डिजिटल मेनू उघडत आहे...",
    welcomeToTable: "टेबलवर आपले स्वागत आहे",
    tapToEnter: "मेनू पाहण्यासाठी कुठेही टॅप करा",
    digitalMenu: "डिजिटल मेनू",
    welcomeVoiceTitle: "Welcome to Dhamalwadi!",
    welcomeVoiceDesc: "अशोक सराफ यांच्या आवाजात स्वागत",
    tapToListenVoice: "अशोक सराफ आवाज ऐकण्यासाठी स्पर्श करा",
    playingAshokSarafVoice: "धमालवाडी स्वागत संदेश सुरू आहे...",
    listenAshokSarafVoice: "धमालवाडी आवाज",
    selectVariant: "आकार किंवा प्रकार निवडा",
    optionalAddons: "पर्यायी ॲड-ऑन्स",
    chefsPick: "शेफची पसंती",
    addToOrder: "ऑर्डरमध्ये जोडा",
    updateItem: "बदल सेव्ह करा",
    unavailable: "उपलब्ध नाही",
    total: "एकूण",
    checkoutTitle: "ऑर्डर पूर्ण करा आणि पाठवा",
    paymentMethod: "पेमेंट पद्धत",
    payAtCounterCash: "टेबलवर रोख / काउंटरवर पैसे द्या",
    payOnlineUpi: "ऑनलाइन पेमेंट (UPI, QR, कार्ड्स)",
    yourDetails: "जवळपास झालेच! 🍽️",
    yourDetailsSubtitle:
      "तुमची ऑर्डर निश्चित करण्यासाठी आणि उत्तम सेवा देण्यासाठी कृपया खालील माहिती भरा.",
    name: "तुमचे नाव",
    namePlaceholder: "तुमचे पूर्ण नाव टाका",
    phone: "मोबाईल नंबर",
    phonePlaceholder: "तुमचा १० अंकी मोबाईल नंबर टाका",
    checkoutNotePlaceholder:
      "काही विशेष सूचना आहेत का? (उदा. कमी तिखट, जादा सॉस, कांदा नको)",
    privacyNote: "तुमची माहिती फक्त ऑर्डरसंबंधित संपर्कासाठीच वापरली जाते.",
    whatsappBillUpdates: "व्हॉट्सॲपवर बिल व थेट अपडेट्स पाठवा",
    placingOrder: "ऑर्डर नोंदवत आहे...",
    confirmOrder: "ऑर्डर निश्चित करा",
    orderStatus: "ऑर्डरची स्थिती",
    orderReceived: "ऑर्डर स्वीकारली",
    orderTrackerDesc: "तुमच्या टेबल ऑर्डरचे थेट अपडेट",
    reviewTitle: "तुमचा अनुभव कसा वाटला?",
    reviewDesc: "आजचे जेवण आणि सेवा कशी वाटली?",
    yourFeedback: "तुमचा अभिप्राय (पर्यायी)",
    feedbackPlaceholder: "तुम्हाला काय आवडले किंवा काय सुधारणा हवी आहे ते सांगा...",
    submitReview: "अभिप्राय सबमिट करा",
    reviewSubmitted: "अभिप्रायाबद्दल मनापासून धन्यवाद!",
    rateOnGoogle: "आम्हाला गुगलवर ५ स्टार द्या",
  },
};
