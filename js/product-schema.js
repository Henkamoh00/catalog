export const PRODUCT_CATEGORIES = {
  'electric-bike': 'الدراجات الكهربائية',
  furniture: 'الأثاث والمفروشات',
  phone: 'الهواتف والأجهزة اللوحية',
  electronics: 'الإلكترونيات والأجهزة',
  bags: 'الحقائب',
  shoes: 'الأحذية',
  accessories: 'الإكسسوارات',
  clothing: 'الملابس',
  appliances: 'الأجهزة المنزلية',
  other: 'منتجات أخرى'
};

export const PRODUCT_FIELDS = {
  'electric-bike': [
    ['batteryPower', 'سعة / قوة البطارية'], ['batteryType', 'نوع البطارية'],
    ['motorPower', 'قوة المحرك'], ['range', 'المدى بالشحنة'],
    ['maxSpeed', 'السرعة القصوى'], ['color', 'اللون'],
    ['chargingTime', 'مدة الشحن'], ['brakeType', 'نوع المكابح'],
    ['wheelSize', 'مقاس العجلات'], ['weight', 'الوزن']
  ],
  furniture: [
    ['dimensions', 'الأبعاد'], ['material', 'الخامة'], ['color', 'اللون'],
    ['style', 'التصميم / الطراز'],
    ['room', 'الغرفة المناسبة'], ['assembly', 'حالة التركيب'], ['maxLoad', 'قدرة التحمل']
  ],
  phone: [
    ['storage', 'سعة التخزين'], ['ram', 'الذاكرة العشوائية RAM'],
    ['screenSize', 'حجم الشاشة'], ['processor', 'المعالج'], ['camera', 'الكاميرا'],
    ['batteryCapacity', 'سعة البطارية'], ['operatingSystem', 'نظام التشغيل'],
    ['network', 'الشبكة'], ['color', 'اللون'], ['condition', 'الحالة'], ['warranty', 'الضمان']
  ],
  electronics: [
    ['deviceType', 'نوع الجهاز'], ['specifications', 'المواصفات التقنية'],
    ['power', 'القدرة الكهربائية'], ['connectivity', 'الاتصال والمنافذ'],
    ['dimensions', 'الأبعاد'], ['color', 'اللون'],
    ['warranty', 'الضمان']
  ],
  bags: [
    ['material', 'الخامة'], ['dimensions', 'الأبعاد'], ['capacity', 'السعة'],
    ['color', 'اللون'], ['closure', 'نوع الإغلاق'], ['compartments', 'عدد الأقسام'],
    ['use', 'الاستخدام']
  ],
  shoes: [
    ['size', 'المقاسات المتوفرة'], ['material', 'الخامة'], ['color', 'اللون'],
    ['sole', 'نوع النعل'], ['shoeType', 'نوع الحذاء'], ['gender', 'الفئة']
  ],
  accessories: [
    ['material', 'الخامة'], ['color', 'اللون'], ['dimensions', 'الأبعاد'],
    ['compatibility', 'التوافق مع الأجهزة / المنتجات'], ['warranty', 'الضمان']
  ],
  clothing: [
    ['size', 'المقاسات المتوفرة'], ['material', 'الخامة'], ['color', 'اللون'],
    ['fit', 'القصة / المقاس'], ['gender', 'الفئة'], ['season', 'الموسم']
  ],
  appliances: [
    ['capacity', 'السعة'], ['power', 'القدرة الكهربائية'], ['energyRating', 'كفاءة الطاقة'],
    ['dimensions', 'الأبعاد'], ['color', 'اللون'], ['warranty', 'الضمان']
  ],
  other: [
    ['modelNumber', 'رقم الموديل'],
    ['material', 'الخامة'], ['color', 'اللون'], ['dimensions', 'الأبعاد'],
    ['warranty', 'الضمان'], ['origin', 'بلد المنشأ']
  ]
};

export function getProductCategory(product = {}) {
  if (PRODUCT_CATEGORIES[product.category]) return product.category;
  if (['batteryPower', 'batteryType', 'motorPower', 'range', 'maxSpeed'].some(key => product[key])) return 'electric-bike';
  return 'other';
}

export function getProductAttributeValues(product = {}) {
  const values = { ...(product.attributes || {}) };
  if (getProductCategory(product) === 'electric-bike') {
    for (const key of ['batteryPower', 'batteryType', 'motorPower', 'range', 'maxSpeed']) {
      if (!values[key] && product[key] != null) values[key] = product[key];
    }
  }
  return values;
}

export function getProductSpecs(product = {}) {
  const category = getProductCategory(product);
  const values = getProductAttributeValues(product);
  const fields = (PRODUCT_FIELDS[category] || PRODUCT_FIELDS.other)
    .map(([key, label]) => ({ key, label, value: values[key] }))
    .filter(item => item.value !== undefined && item.value !== null && String(item.value).trim() !== '');
  const custom = Array.isArray(product.customAttributes) ? product.customAttributes : [];
  for (const item of custom) {
    if (item && String(item.label || '').trim() && String(item.value || '').trim()) {
      fields.push({ key: `custom-${fields.length}`, label: String(item.label), value: String(item.value) });
    }
  }
  return fields;
}

export function getCategoryLabel(category) {
  return PRODUCT_CATEGORIES[category] || PRODUCT_CATEGORIES.other;
}
