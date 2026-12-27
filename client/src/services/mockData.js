export const HARDCODED_CATEGORIES = [
  { id: 1, name: 'Prescription Medicines', product_count: 3 },
  { id: 2, name: 'Over-The-Counter (OTC)', product_count: 3 },
  { id: 3, name: 'Vitamins & Supplements', product_count: 2 },
  { id: 4, name: 'Personal & Skin Care', product_count: 1 },
  { id: 5, name: 'Baby & Child Health', product_count: 0 },
  { id: 6, name: 'Medical Devices & First Aid', product_count: 1 }
];

export const HARDCODED_PRODUCTS = [
  {
    id: 1,
    category_id: 2,
    category_name: 'Over-The-Counter (OTC)',
    name: 'Panadol Advance 500mg',
    bar_code_serial: 'BAR-PAN-500',
    brand: 'GSK Consumer',
    dosage_form: 'Tablet',
    price: 4.5,
    description: 'Fast-acting relief for headache, muscular aches, fever, and minor body pains.',
    instructions: 'Take 1 to 2 tablets every 4 to 6 hours as needed. Do not exceed 8 tablets in 24 hours.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSg1gG0cSrYdEuirOu140P9SFMdP4e3afpftjW8qQodTVolmIBvyx3PoV5C&s=10'
  },
  {
    id: 2,
    category_id: 2,
    category_name: 'Over-The-Counter (OTC)',
    name: 'Advil Liqui-Gels 200mg',
    bar_code_serial: 'BAR-ADV-200',
    brand: 'Pfizer Consumer',
    dosage_form: 'Liquid Gel Capsule',
    price: 6.25,
    description: 'Non-steroidal anti-inflammatory drug providing rapid target relief for inflammation, backache, and toothache.',
    instructions: 'Take 1 capsule with food every 6 hours. Drink a full glass of water.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://cloudinary.images-iherb.com/image/upload/f_auto,q_auto:eco/images/ail/ail16989/l/44.jpg'
  },
  {
    id: 3,
    category_id: 1,
    category_name: 'Prescription Medicines',
    name: 'Augmentin 1g',
    bar_code_serial: 'BAR-AUG-1000',
    brand: 'GlaxoSmithKline',
    dosage_form: 'Tablet',
    price: 18.5,
    description: 'Broad spectrum antibiotic indicated for bacterial infections of respiratory tract, ENT, and skin.',
    instructions: 'Take 1 tablet every 12 hours at the start of a meal as directed by your physician.',
    prescription_required: 1,
    is_active: 1,
    image_url: 'https://media.zid.store/cdn-cgi/image/fit=scale-down,width=770,height=770/https://media.zid.store/56c63adb-b107-44ce-93c1-2d3f9b75f24e/67d81eaf-4dfa-471e-b1dd-da661a41ceaa.jpg'
  },
  {
    id: 4,
    category_id: 1,
    category_name: 'Prescription Medicines',
    name: 'Lipitor 20mg',
    bar_code_serial: 'BAR-LIP-020',
    brand: 'Viatris',
    dosage_form: 'Film-Coated Tablet',
    price: 24.0,
    description: 'Cholesterol-lowering medication (statin) to prevent cardiovascular events and manage lipid profile.',
    instructions: 'Take 1 tablet daily at bedtime, with or without food.',
    prescription_required: 1,
    is_active: 1,
    image_url: 'https://www.alsultanpharmacy.com/cdn/shop/files/666983a25970e287fc676394_lipitor-20-mg-30-tabs-for-high-cholesterol.webp?v=1746971192&width=800'
  },
  {
    id: 5,
    category_id: 3,
    category_name: 'Vitamins & Supplements',
    name: 'Centrum Multivitamin Adults 50+',
    bar_code_serial: 'BAR-CEN-050',
    brand: 'Haleon',
    dosage_form: 'Coated Tablet',
    price: 15.0,
    description: 'Formulated with 24 key micronutrients to support bone health, eye health, and vitality for mature adults.',
    instructions: 'Take 1 tablet daily with a meal and plenty of water.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgHhy0q7dqYIKQBHb_2fVCLkWdyYR2dkd-KIPvdhEo-g&s=10'
  },
  {
    id: 6,
    category_id: 3,
    category_name: 'Vitamins & Supplements',
    name: 'Vitamin C 1000mg + Zinc Effervescent',
    bar_code_serial: 'BAR-VIT-1000',
    brand: 'Redoxon',
    dosage_form: 'Effervescent Tablet',
    price: 5.75,
    description: 'Immune defense formula that dissolves into an invigorating orange-flavored drink.',
    instructions: 'Dissolve 1 tablet in 200ml cold water once daily.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://i0.wp.com/lifeplusmm.com/wp-content/uploads/2023/06/60114071.png?fit=511%2C421&ssl=1'
  },
  {
    id: 7,
    category_id: 4,
    category_name: 'Personal & Skin Care',
    name: 'La Roche-Posay Anthelios SPF50+',
    bar_code_serial: 'BAR-LRP-050',
    brand: 'La Roche-Posay',
    dosage_form: 'Fluid',
    price: 22.0,
    description: 'Ultra-light daily sunscreen providing broad spectrum protection against UVA/UVB rays for sensitive skin.',
    instructions: 'Apply liberally 15 minutes before sun exposure. Reapply every 2 hours.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://myholdal.com/cdn/shop/files/Untitleddesign_16_61b5b918-8053-4d0d-81f9-de66919e94a6.png?v=1757398999'
  },
  {
    id: 8,
    category_id: 6,
    category_name: 'Medical Devices & First Aid',
    name: 'Omron M3 Automatic Blood Pressure Monitor',
    bar_code_serial: 'BAR-OMR-003',
    brand: 'Omron Healthcare',
    dosage_form: 'Digital Device',
    price: 65.0,
    description: 'Clinically validated upper arm blood pressure monitor with easy high-blood-pressure indicator and irregular heartbeat detector.',
    instructions: 'Rest for 5 minutes before reading. Place cuff 2cm above elbow level.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://www.curelinehealthcare.com/cdn/shop/files/Omron-Bloodpressure-M3-Comfort-Afib-Box.png?v=1781949390&width=1000'
  },
  {
    id: 9,
    category_id: 2,
    category_name: 'Over-The-Counter (OTC)',
    name: 'Cetamol 500mg Generic',
    bar_code_serial: 'BAR-CET-500',
    brand: 'Benta Pharma',
    dosage_form: 'Tablet',
    price: 1.8,
    description: 'Cost-effective generic paracetamol with equivalent bioequivalence.',
    instructions: '1 to 2 tablets every 4 to 6 hours as required.',
    prescription_required: 0,
    is_active: 1,
    image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 10,
    category_id: 1,
    category_name: 'Prescription Medicines',
    name: 'Atorva 20mg Generic',
    bar_code_serial: 'BAR-ATO-020',
    brand: 'Pharmaline',
    dosage_form: 'Tablet',
    price: 11.5,
    description: 'Bioequivalent generic atorvastatin lowering LDL cholesterol.',
    instructions: 'Take 1 tablet daily with or without food.',
    prescription_required: 1,
    is_active: 1,
    image_url: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=500&auto=format&fit=crop&q=60'
  }
];

export const HARDCODED_SERVICES = [
  {
    id: 1,
    title: 'Online Prescription Fulfillment',
    description: 'Upload your doctor prescription securely and receive pharmacist-verified medications delivered to your door.',
    icon: 'bi-file-earmark-medical'
  },
  {
    id: 2,
    title: 'Clinical Pharmacist Consultation',
    description: 'Ask our licensed clinical pharmacists about dosages, drug interactions, and personalized therapy guidance.',
    icon: 'bi-chat-dots'
  },
  {
    id: 3,
    title: 'Check Your Health Screening',
    description: 'Track your BMI, blood pressure indicators, and lifestyle risk score with instant digital health assessments.',
    icon: 'bi-heart-pulse'
  },
  {
    id: 4,
    title: 'Automated Refill Reminders',
    description: 'Schedule daily dosage alerts and monthly refill dates so you never miss an essential dose.',
    icon: 'bi-alarm'
  }
];

export const HARDCODED_HEALTH_QUESTIONS = [
  {
    id: 1,
    category: 'General',
    question_text: 'How often do you engage in moderate physical exercise per week?',
    risk_weight: 2,
    options: [
      { text: 'More than 150 minutes', score: 0, risk_flag: 'Low' },
      { text: '60 to 150 minutes', score: 1, risk_flag: 'Low' },
      { text: 'Less than 60 minutes', score: 2, risk_flag: 'Moderate' },
      { text: 'Sedentary / Almost none', score: 3, risk_flag: 'High' }
    ]
  },
  {
    id: 2,
    category: 'Cardiovascular',
    question_text: 'Do you have a personal or family history of high blood pressure or heart disease?',
    risk_weight: 3,
    options: [
      { text: 'No history', score: 0, risk_flag: 'Low' },
      { text: 'One grandparent or distant relative', score: 1, risk_flag: 'Low' },
      { text: 'Direct parent or sibling', score: 2, risk_flag: 'Moderate' },
      { text: 'Yes, diagnosed myself', score: 4, risk_flag: 'High' }
    ]
  },
  {
    id: 3,
    category: 'General',
    question_text: 'How many hours of quality sleep do you average per night?',
    risk_weight: 1,
    options: [
      { text: '7 to 9 hours', score: 0, risk_flag: 'Low' },
      { text: '6 to 7 hours', score: 1, risk_flag: 'Low' },
      { text: '5 to 6 hours', score: 2, risk_flag: 'Moderate' },
      { text: 'Less than 5 hours regularly', score: 3, risk_flag: 'High' }
    ]
  }
];

export const HARDCODED_AI_KNOWLEDGE = [
  {
    category: 'Navigation',
    trigger_keywords: 'order, buy, purchase, shop, cart',
    response_content: 'You can easily order online by browsing our products catalog. Click on any item to view dosage and details, then add items to your cart and complete checkout.',
    suggested_links: [{ title: 'Browse Medicines', url: '/products' }, { title: 'My Cart', url: '/customer/cart' }]
  },
  {
    category: 'Prescription',
    trigger_keywords: 'prescription, doctor note, rx, antibiotics',
    response_content: 'Prescription medicines require a valid doctor prescription. You can attach a photo or PDF of your prescription during checkout, and our clinical pharmacists will review it before dispatch.',
    suggested_links: [{ title: 'Consult a Pharmacist', url: '/customer/consultations' }, { title: 'Browse Medicines', url: '/products' }]
  },
  {
    category: 'Refill',
    trigger_keywords: 'refill, reminder, medicine schedule, monthly medication',
    response_content: 'PharmaGo provides an automated Refill Reminder tool in your account. You can set up refill dates, doses, and schedules so you never run out of your essential therapies.',
    suggested_links: [{ title: 'Refill Reminders', url: '/customer/refills' }]
  },
  {
    category: 'Health Check',
    trigger_keywords: 'bmi, blood pressure, glucose, health screening, check health',
    response_content: 'Use our Check Your Health hub to calculate your Body Mass Index (BMI), evaluate blood pressure indicators, and track your wellness risk score.',
    suggested_links: [{ title: 'Check Your Health Hub', url: '/customer/health-check' }]
  },
  {
    category: 'Comparison',
    trigger_keywords: 'compare, generic, cheaper, alternative, price difference',
    response_content: 'Our Medicine Comparison tool lets you compare brand medicines with bioequivalent generic alternatives, showing exact price differences.',
    suggested_links: [{ title: 'Medicine Comparison', url: '/customer/comparison' }]
  }
];

const todayIso = new Date().toISOString().split('T')[0];
const plusDaysIso = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const INITIAL_USERS = [
  {
    id: 2,
    email: 'zahraa@gmail.com',
    password: '123456',
    phone: '+961 70 123 456',
    role: 'customer',
    full_name: 'Zahraa Farhat',
    date_of_birth: '2002-05-14',
    gender: 'Female',
    blood_group: 'O+',
    notes: 'Prefers evening delivery to Beirut address.'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 1,
    user_id: 2,
    discount_amount: 0,
    payment_status: 'paid',
    order_status: 'Delivered',
    shipping_address: 'Hamra Street, Building 14, 3rd Floor, Beirut',
    contact_phone: '+961 70 123 456',
    order_notes: 'Please call upon arrival.',
    items: [
      {
        id: 1,
        order_id: 1,
        product_id: 1,
        quantity: 2,
        unit_price: 4.5,
        total_price: 9.0,
        frequency: 'Twice daily as needed',
        date: todayIso,
        product_name: 'Panadol Advance 500mg',
        bar_code_serial: 'BAR-PAN-500',
        brand: 'GSK Consumer',
        dosage_form: 'Tablet',
        image_url: HARDCODED_PRODUCTS[0].image_url,
        prescription_required: 0
      },
      {
        id: 2,
        order_id: 1,
        product_id: 6,
        quantity: 1,
        unit_price: 5.75,
        total_price: 5.75,
        frequency: 'Once daily in the morning',
        date: todayIso,
        product_name: 'Vitamin C 1000mg + Zinc Effervescent',
        bar_code_serial: 'BAR-VIT-1000',
        brand: 'Redoxon',
        dosage_form: 'Effervescent Tablet',
        image_url: HARDCODED_PRODUCTS[5].image_url,
        prescription_required: 0
      }
    ]
  },
  {
    id: 2,
    user_id: 2,
    discount_amount: 0,
    payment_status: 'paid',
    order_status: 'Approved',
    shipping_address: 'Hamra Street, Building 14, 3rd Floor, Beirut',
    contact_phone: '+961 70 123 456',
    order_notes: 'Prescription verified.',
    items: [
      {
        id: 3,
        order_id: 2,
        product_id: 4,
        quantity: 1,
        unit_price: 24.0,
        total_price: 24.0,
        frequency: 'Once daily at bedtime',
        date: todayIso,
        product_name: 'Lipitor 20mg',
        bar_code_serial: 'BAR-LIP-020',
        brand: 'Viatris',
        dosage_form: 'Film-Coated Tablet',
        image_url: HARDCODED_PRODUCTS[3].image_url,
        prescription_required: 1
      },
      {
        id: 4,
        order_id: 2,
        product_id: 7,
        quantity: 1,
        unit_price: 22.0,
        total_price: 22.0,
        frequency: 'Daily before sun exposure',
        date: todayIso,
        product_name: 'La Roche-Posay Anthelios SPF50+',
        bar_code_serial: 'BAR-LRP-050',
        brand: 'La Roche-Posay',
        dosage_form: 'Fluid',
        image_url: HARDCODED_PRODUCTS[6].image_url,
        prescription_required: 0
      }
    ]
  }
];

export const INITIAL_ASSESSMENTS = [
  {
    id: 1,
    user_id: 2,
    height_cm: 165,
    weight_kg: 60,
    diastolic_bp: 76,
    risk_score: 1,
    date: todayIso,
    bmi_score: 22.04,
    bmi_category: 'Normal weight'
  }
];

export const INITIAL_REFILLS = [
  {
    id: 1,
    user_id: 2,
    product_id: 6,
    medication_name: 'Vitamin C 1000mg + Zinc Effervescent',
    prod_image: HARDCODED_PRODUCTS[5].image_url,
    dosage: '1 Effervescent Tablet',
    frequency: 'Daily',
    reminder_time: '09:00:00',
    next_refill_date: plusDaysIso(5),
    status: 'active',
    notification_notes: 'Take after breakfast dissolved in 200ml water.'
  },
  {
    id: 2,
    user_id: 2,
    product_id: 5,
    medication_name: 'Centrum Multivitamin Adults 50+',
    prod_image: HARDCODED_PRODUCTS[4].image_url,
    dosage: '1 Coated Tablet',
    frequency: 'Daily',
    reminder_time: '13:00:00',
    next_refill_date: plusDaysIso(10),
    status: 'active',
    notification_notes: 'Take daily with lunch.'
  }
];

export const INITIAL_CONSULTATIONS = [
  {
    id: 1,
    type: 'consultation',
    user_id: 2,
    pharmacist_id: 1,
    pharmacist_name: 'PharmaGo Chief Pharmacist',
    pharmacist_email: 'pharma@gmail.com',
    subject: 'Best time to take Vitamin C + Zinc with meals?',
    question: 'Hello Doctor, I take an effervescent Vitamin C + Zinc tablet every morning. Does it help if I take it alongside my morning meal?',
    urgency: 'Low',
    status: 'Answered',
    pharmacist_reply: 'Hello Zahraa! Taking Vitamin C with your morning meal enhances the absorption of dietary nutrients while minimizing stomach sensitivity.',
    replied_at: new Date().toISOString()
  },
  {
    id: 2,
    type: 'consultation',
    user_id: 2,
    pharmacist_id: null,
    pharmacist_name: null,
    pharmacist_email: null,
    subject: 'Sunscreen recommendation under makeup for sensitive skin',
    question: 'Is La Roche-Posay Anthelios SPF50+ Fluid suitable for daily wear under makeup without clogging pores?',
    urgency: 'Medium',
    status: 'Open',
    pharmacist_reply: null,
    replied_at: null
  }
];
