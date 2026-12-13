import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import { useEffect } from 'react';

const en = {
  brand: { slogan: 'Designed by you. Tailored for you.' },
  nav: { shop: 'Shop', studio: 'Design Studio', bagStudio: 'Bag Studio', stylist: 'AI Stylist', undertoneColors: 'Undertone Colors', collections: 'Collections', how: 'How it works', about: 'About', faq: 'FAQ', admin: 'Admin', lang: 'عربي', langLabel: 'Switch to Arabic', themeLight: 'Light mode', themeDark: 'Dark mode', themeLightLabel: 'Switch to light mode', themeDarkLabel: 'Switch to dark mode', search: 'Search', favorites: 'Favorites', bag: 'Bag', account: 'Account', menu: 'Menu', measurements: 'Measurements' },
  common: {
    addToBag: 'Add to bag', added: 'Added', customize: 'Customize this piece', customizeShort: 'Customize this', retry: 'Try again',
    errorTitle: 'Something slipped a stitch', errorBody: "We couldn't load this right now. Please try again.",
    save: 'Save', saving: 'Saving…', loading: 'Loading…', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', remove: 'Remove', back: 'Back', next: 'Next',
    optional: 'Optional', free: 'Free', viewAll: 'View all', photoSlot: 'Photo coming soon', colorPreview: 'Color preview',
    required: 'This field is required', phoneInvalid: 'Enter a valid Kuwaiti number: 8 digits starting with 5, 6 or 9',
    emailInvalid: 'Enter a valid email address', addedToast: 'Added to your bag', favAdded: 'Saved to favorites', favRemoved: 'Removed from favorites',
    genericError: 'Something went wrong, please try again.', color: 'Color', fabric: 'Fabric', fit: 'Fit', monogram: 'Monogram', piece: 'Piece', quantity: 'Quantity',
    goHome: 'Back to home', from: 'from',
  },
  home: {
    eyebrow: 'Made-to-measure atelier · Kuwait', line: 'Pick the piece, the fabric, the color and the fit. We cut it to your exact measurements and deliver it to your door, no fittings, no back-and-forth.',
    start: 'Start designing', browse: 'Browse looks', featured: 'This season on the cutting table', featuredSub: 'Every piece can be worn as shown or reworked in the Studio.',
    howTitle: 'From your idea to your door', howSub: 'Four steps. One visit to nowhere.',
    s1: 'Discover', s1d: 'Browse the collection or start from a blank pattern.', s2: 'Customize', s2d: 'Choose fabric, color, fit and your initials.',
    s3: 'Measure', s3d: 'Enter seven measurements, or we come to you.', s4: 'Receive', s4d: 'Hand-finished and delivered in 7 to 10 days.',
    fabricsTitle: 'Four fabrics, chosen for Kuwait', fabricsSub: 'From summer linen to occasion silk, each priced openly.',
    ctaTitle: 'Your measurements. Your initials. Nobody else’s abaya.', ctaBtn: 'Open the Studio', stat1: 'days to your door', stat2: 'colors', stat3: 'measurements, once',
  },
  offer: {
    title: 'A little welcome gift', subtitle: 'Sign up by email for 10% off your first order. Your code is valid for 30 days.',
    submit: 'Get my 10% code', success: 'Your first-order code is ready', emailSent: 'We sent your offer to your inbox.',
    demoMessage: 'Save this code for checkout. It is shown here as a fallback if email delivery is unavailable.',
    yourCode: 'Your personal code', expires: 'Valid until {{date}}', duplicate: 'This email already has a first-order offer.',
    invalid: 'This code is invalid, expired, or already used.', ineligible: 'The first-order offer is no longer available for this email.',
    applied: '10% first-order offer applied', apply: 'Apply code', code: 'Discount code', discount: 'First-order discount',
    email: 'Email for this offer', authPrompt: 'Already have an account? Sign in, or create one. You can also check out as a guest.',
    signInCheckout: 'Sign in', createCheckout: 'Create account', guestCheckout: 'Continue as guest',
    statusUnused: 'Unused', statusUsed: 'Used', statusExpired: 'Expired', subscribers: 'First-order offers',
  },
  collections: {
    title: 'Made for the moments', sub: 'Looks to meet the occasion, each one made yours.',
    graduation: 'Graduation', work: 'Workday', eid: 'Eid', wedding: 'Wedding guest',
    graduationSub: 'A confident finish for a milestone worth remembering.',
    workSub: 'Easy, considered pieces for your working week.',
    eidSub: 'Thoughtful occasion pieces for the days that bring everyone together.',
    weddingSub: 'A little more polish for a day worth celebrating.',
    view: 'Explore collection', empty: 'We are still adding pieces to this edit.',
  },
  stylist: {
    title: 'Your personal stylist', sub: 'Tell us where you are going. We will build a complete look from the Tafsal pieces available today.',
    occasion: 'What are you dressing for?', custom: 'Or tell us in your own words', customPh: 'A sunset graduation dinner…',
    graduation: 'Graduation', work: 'Work', eid: 'Eid', wedding: 'Wedding guest',
    suggest: 'Create my look', working: 'Putting a look together…', result: 'A look picked for you',
    customize: 'Customize this look', choosePrimary: 'Choose the piece to customize first',
    noLook: 'Could not find a look this time.', note: 'Recommendations use current products only. Prices and colors are shown on each piece.',
  },
  undertoneColors: {
    title: 'Undertone Outfit Colors', subtitle: 'Find colors that flatter your undertone, with a live palette and clear color advice.',
    homeTitle: 'Find your undertone colors', homeSub: 'Choose Warm, Cool, or Neutral to see a live palette and color advice for your look.', homeAction: 'Explore undertone colors',
    choose: 'Choose your skin undertone', warm: 'Warm', cool: 'Cool', neutral: 'Neutral',
    warmDesc: 'Golden, peachy, or olive hints', coolDesc: 'Pink, red, or blue hints', neutralDesc: 'A balanced mix of warm and cool hints',
    seedColor: 'Seed color', quizOpen: 'Not sure?', quizTitle: 'Find your undertone', quizIntro: 'Answer these three quick questions for a starting point.',
    veinQuestion: 'What color do your veins look like?', veinGreen: 'Green', veinBlue: 'Blue or purple', veinUnsure: 'Not sure',
    jewelryQuestion: 'Which jewelry looks better on you?', jewelryGold: 'Gold', jewelrySilver: 'Silver', jewelryBoth: 'Both',
    sunQuestion: 'How does your skin react to the sun?', sunTan: 'Tans easily', sunBurn: 'Burns first', sunVariable: 'It varies',
    quizResult: 'Your likely undertone', quizResultBody: 'This is a quick guide, not a definitive test.', useResult: 'Use this undertone', restartQuiz: 'Start over',
    paletteTitle: 'Your live color palette', palettePrompt: 'Choose an undertone to create your palette.', liveData: 'Live data from The Color API',
    aiTitle: 'Your Tafsal color guide', recommendation: 'Best outfit colors', why: 'Why they work', avoidTitle: 'Colors to avoid', avoidReason: 'Why to avoid them',
    thinking: 'Finding your best color harmony…', loadingPalette: 'Creating your live palette…', hexLabel: 'HEX',
    retry: 'Try again',
    errors: {
      missingKey: 'Color advice needs OPENROUTER_API_KEY in Replit Secrets.',
      invalidKey: 'The OpenRouter key was not accepted. Check OPENROUTER_API_KEY in Replit Secrets.',
      aiRateLimit: 'Your color guide is busy right now. Wait a moment, then retry.',
      aiTimeout: 'The color guide is taking too long. Please try again.',
      aiUnavailable: 'Color advice is unavailable right now. Please retry.',
      colorRateLimit: 'Live color palettes are busy right now. Wait a moment and retry.',
      colorTimeout: 'The live palette is taking too long to load. Please try again.',
      colorUnavailable: 'The live color service is unavailable right now. Please retry.',
    },
  },
  beauty: {
    title: 'Complete the look', sub: 'Color pairings that bring your outfit together. They update as you choose a new color.',
    makeup: 'Makeup colors', hijab: 'Hijab color', mood: 'A tonal pairing, matched to {{color}}.',
    picks: {
      Plum: ['Berry rose · soft mauve', 'Soft blush · warm taupe'],
      Midnight: ['Rosewood · champagne', 'Pearl ivory · midnight'],
      Sand: ['Warm peach · bronze', 'Cream · soft cocoa'],
      Olive: ['Rose nude · bronze', 'Oat milk · soft olive'],
      Blush: ['Petal pink · soft champagne', 'Warm ivory · rose'],
      Ivory: ['Soft rose · warm taupe', 'Ivory · muted olive'],
      Onyx: ['Classic rose · soft gold', 'Champagne · deep plum'],
      Cocoa: ['Warm rose · copper', 'Soft sand · warm cream'],
    },
  },
  sizeEstimate: {
    title: 'Find my size', sub: 'Start with a height-and-weight estimate, then fine-tune the numbers below.',
    height: 'Height (cm)', weight: 'Weight (kg)', estimate: 'Estimate measurements',
    disclaimer: 'This is a rough starting point, not a body scan or tailoring measurement. Please check and edit every value before saving.',
    invalid: 'Enter a height from 140–195 cm and a weight from 35–150 kg.',
    filled: 'Estimated values added below. Review and edit each measurement before saving.',
  },
  reviews: {
    title: 'Customer notes', verified: 'Verified delivery', count: '{{count}} reviews',
    leave: 'Share your experience', order: 'Choose a delivered order', rating: 'Your rating',
    comment: 'A note for the next customer', commentPh: 'How did the fit and fabric feel?',
    submit: 'Send review', sending: 'Sending…', saved: 'Thank you for your review.',
    noReviews: 'No reviews yet. Be the first to share your experience after delivery.',
    needDelivered: 'Reviews are available after your order is marked delivered.',
    login: 'Sign in to leave a review', already: 'You have reviewed this piece from that order.',
    stars: '{{count}} out of 5 stars',
  },
  shop: { title: 'The collection', sub: 'Search in Arabic or English, then make it yours.', search: 'Search pieces, fabrics, colors…', all: 'All', sort: 'Sort', newest: 'Newest', low: 'Price: low to high', high: 'Price: high to low', results: '{{n}} pieces', emptyTitle: 'Nothing matches that yet', emptyBody: 'Try another word, clear the filters, or design exactly what you have in mind.', clear: 'Clear filters' },
  product: { notFound: 'This piece is no longer on the rail.', colors: 'Available colors', related: 'You may also like', zoom: 'Click to enlarge', details: 'Details', madeToMeasure: 'Cut to your measurements · 7–10 days', favorite: 'Add to favorites', unfavorite: 'Remove from favorites' },
  studio: {
    title: 'Design Studio', sub: 'Every choice updates the preview and the price instantly.', step: 'Step {{n}} of 5',
    t1: 'Choose your piece', t2: 'Choose the fabric', t3: 'Choose the color', t4: 'Choose the fit', t5: 'Add a monogram',
    monoHint: 'Up to 3 letters, Arabic or English. Embroidered tone-on-tone. +3 KD', monoPh: 'e.g. ن.ع or SAR', monoInvalid: 'Letters only, up to 3 (Arabic or English)',
    summary: 'Your design', total: 'Total', addDesign: 'Add my design to bag', update: 'Update my design', noMono: 'No monogram', livePreview: 'Live preview',
    illustration: 'Illustration of your design', basedOn: 'Starting from', editing: 'Editing a design from your bag',
    slim: 'Close to the body, sharp lines', regular: 'Our classic, easy through the body', relaxed: 'Generous and flowing',
  },
  bags: {
    title: 'Customize your bag', sub: 'Choose a shape, material and finishing touches. Your price updates as you go.',
    preview: 'Live preview', chooseStyle: 'Choose a style', chooseMaterial: 'Choose a material', chooseColor: 'Choose a color',
    chooseHardware: 'Choose your hardware', chooseStrap: 'Choose your strap', personalize: 'Make it yours',
    monogram: 'Initials', monogramPh: 'e.g. SAR', monogramHint: 'Optional · up to 3 Arabic or English letters · +3 KD', noMonogram: 'No initials',
    matchOutfit: 'Match my outfit', noOutfit: 'Add an outfit to your bag first to match its color.',
    matched: 'Bag color matched to your outfit.', summary: 'Your bag', total: 'Total',
    add: 'Add my bag to the bag', update: 'Update my bag', editing: 'Editing a bag from your bag',
    customize: 'Customize this bag', notAvailable: 'Bag styles are not available right now. Please try again.',
  },
  meas: {
    title: 'Your measurements', sub: 'Measure once. We keep them safe for every future order.', tabEnter: 'Enter my measurements', tabVisit: 'Book a home visit',
    height: 'Height', chest: 'Chest', waist: 'Waist', hips: 'Hips', shoulder: 'Shoulder width', sleeve: 'Sleeve length', inseam: 'Inseam',
    gheight: 'Stand straight without shoes, from the top of your head to the floor.', gchest: 'Around the fullest part of the chest, tape level.', gwaist: 'Around the narrowest part of your waist.', ghips: 'Around the fullest part of your hips.', gshoulder: 'From one shoulder edge to the other across the back.', gsleeve: 'From the shoulder edge down to the wrist bone.', ginseam: 'From the inner top of the leg down to the ankle.',
    range: 'Enter a value between {{min}} and {{max}} cm', save: 'Save measurements', saved: 'Measurements saved', savedAccount: 'Saved to your account for next time', savedGuest: 'Saved on this device. Sign in to keep them on your account.',
    visitTitle: 'We come to you', visitSub: 'A Tafsal tailor visits your home anywhere in Kuwait, free of charge.', date: 'Date', slot: 'Time slot', area: 'Area', phone: 'Phone', book: 'Book my visit', booked: 'Visit booked', bookedFor: 'Your tailor will visit on {{date}}, {{slot}}, in {{area}}.', dateInvalid: 'Choose a date from tomorrow onward',
    have: 'Measurements on file', haveVisit: 'Home visit booked', continue: 'Continue to bag', chooseArea: 'Choose your area', cm: 'cm',
  },
  cart: { title: 'Your bag', empty: 'Your bag is waiting', emptyBody: 'Start with a piece from the collection, or design one from scratch.', subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total', freeOver: 'Free delivery on orders above 50 KD', addMore: 'Add {{amount}} more for free delivery', checkout: 'Checkout', viewBag: 'View full bag', custom: 'Custom design', needMeas: 'Before checkout, add your measurements or book a home visit.', addMeas: 'Add measurements', ready: 'Measurements ready', visitReady: 'Home visit booked', continue: 'Continue shopping' },
  checkout: {
    title: 'Checkout', delivery: 'Delivery details', name: 'Full name', phone: 'Mobile number', governorate: 'Governorate', area: 'Area', block: 'Block', street: 'Street', building: 'Building / house', notes: 'Order notes', notesPh: 'Anything your tailor should know?',
    payment: 'Payment', demo: 'Demo mode: no real payment will be taken.', place: 'Place order', placing: 'Placing your order…', summary: 'Order summary', choose: 'Choose…', blocked: 'One more step before checkout', blockedBody: 'We need your measurements or a booked home visit to cut your pieces.',
    nameInvalid: 'Please enter your name (at least 2 letters)', areaInvalid: 'Choose your area', govInvalid: 'Choose your governorate', paidWith: 'Payment',
  },
  conf: { title: 'Thank you, your order is in', sub: 'Our atelier has received your order. You will be able to follow every stage of it.', number: 'Order number', eta: 'Estimated delivery', notFound: 'We could not find this order on this device.', track: 'Track in my account', keep: 'Keep shopping', demo: 'Demo order: no payment was taken.' },
  account: {
    title: 'My account', signIn: 'Sign in', register: 'Create account', email: 'Email', password: 'Password', name: 'Name', pwHint: '10 to 72 characters', pwInvalid: 'Password must be 10 to 72 characters',
    welcome: 'Welcome back, {{name}}', logout: 'Sign out', profile: 'Profile', measurements: 'Measurements', favorites: 'Favorites', orders: 'Orders', profileSaved: 'Profile saved',
    noMeas: 'No measurements yet', noMeasBody: 'Add them once and every order will fit.', update: 'Update measurements', noOrders: 'No orders yet', noOrdersBody: 'Your first made-to-measure piece will appear here.',
    noFavs: 'No favorites yet', noFavsBody: 'Tap the heart on any piece to keep it here.', refresh: 'Refresh', placed: 'Placed {{date}}', authSub: 'Save your measurements, favorites and follow every order.', loggedOut: 'Signed out',
    confirmEmail: 'Check your inbox for the confirmation link. You can sign in after confirming your email.', signInRequired: 'Sign in to save favorites and measurements.',
    authMigrationNotice: 'Previously created Tafsal passwords were not migrated. Create an account with the same email and choose a new password; verified emails can link eligible legacy history.',
    authRateLimit: 'Sign-up emails are temporarily rate-limited. Please wait a while and try again.',
    authCredentialsInvalid: 'The email or password is incorrect.',
    authAlreadyExists: 'An account with this email already exists. Please sign in instead.',
  },
  favs: { title: 'Favorites', sub: 'Pieces you are thinking about.', guest: 'Saved on this device. Sign in to keep them everywhere.' },
  about: {
    title: 'An atelier that fits in your phone', p1: 'Tafsal started with a simple frustration: three visits to the tailor for one blazer. We wanted the feeling of a private atelier, without the traffic and the waiting.',
    p2: 'Every piece is cut in Kuwait to your measurements, in fabrics chosen for our climate and our occasions. You design it; our tailors make it real.', faq: 'Questions, answered',
    q1: 'How long does delivery take?', a1: 'Every piece is made for you, so delivery takes 7 to 10 days anywhere in Kuwait. Delivery is free on orders above 50 KD, otherwise 2 KD.',
    q2: 'What if something doesn’t fit?', a2: 'If it doesn’t fit as promised, we alter it free within 14 days of delivery. Just message us on Instagram @tafsal.kw.',
    q3: 'Which fabrics do you use?', a3: 'Linen for summer, crepe for everyday drape, wool for structure and silk for occasions. Each is shown with its price in the Studio.',
    q4: 'How can I pay?', a4: 'KNET, credit card or cash on delivery. The store is currently in demo mode, so no real payment is taken.',
    q5: 'Can you take my measurements?', a5: 'Yes. Book a free home visit and a tailor will come to you at a time that suits you.',
  },
  admin: {
    title: 'Atelier dashboard', restricted: 'This area is for the Tafsal team', restrictedBody: 'Sign in with an admin account to continue.', stats: 'Overview', products: 'Products', orders: 'Orders',
    totalOrders: 'Total orders', revenue: 'Revenue', best: 'Best-selling piece', none: 'No orders yet', newProduct: 'New product', editProduct: 'Edit product',
    nameEn: 'Name (English)', nameAr: 'Name (Arabic)', descEn: 'Description (English)', descAr: 'Description (Arabic)', category: 'Category', mainFabric: 'Main fabric', otherFabrics: 'Fabrics offered', price: 'Price (KD)', colors: 'Colors', featured: 'Featured on home',
    images: 'Photos', upload: 'Upload photos', uploading: 'Uploading…', imgColor: 'Shown color', anyColor: 'All colors / base', noImages: 'Image slot empty. Upload photos to replace the blush placeholder.',
    deleteTitle: 'Delete this product?', deleteBody: 'It will disappear from the shop immediately.', created: 'Product created', updated: 'Product updated', deleted: 'Product deleted', statusUpdated: 'Status updated',
    all: 'All', customer: 'Customer', address: 'Address', items: 'Items', visit: 'Home visit #{{id}}', noMeas: 'No measurements attached', emptyOrders: 'No orders with this status', priceInvalid: 'Price must be between 1 and 1000', colorsInvalid: 'Pick at least one color', fieldInvalid: 'Required in both languages',
  },
  nf: { title: 'This page was never cut', body: 'The pattern you are looking for doesn’t exist, or it has moved.', },
  footer: { tagline: 'Made-to-measure modest outfits, cut in Kuwait.', shop: 'Shop', help: 'Help', rights: 'All rights reserved.', copyright: '© {{year}} Tafsal. Designed & developed by Ayat Akbar' },
  status: { title: 'Order status' },
};

type Dict = typeof en;

const ar: Dict = {
  brand: { slogan: 'انتي تصممين، واحنا نفصّل.' },
   nav: { shop: 'المتجر', studio: 'استوديو التصميم', bagStudio: 'استوديو الشنط', stylist: 'منسقة الأزياء الذكية', undertoneColors: 'ألوان الأندرتون', collections: 'المجموعات', how: 'طريقة الطلب', about: 'من نحن', faq: 'الأسئلة', admin: 'الإدارة', lang: 'EN', langLabel: 'التحويل إلى الإنجليزية', themeLight: 'الوضع الفاتح', themeDark: 'الوضع الداكن', themeLightLabel: 'التبديل إلى الوضع الفاتح', themeDarkLabel: 'التبديل إلى الوضع الداكن', search: 'بحث', favorites: 'المفضلة', bag: 'السلة', account: 'حسابي', menu: 'القائمة', measurements: 'المقاسات' },
  common: {
    addToBag: 'أضيفي للسلة', added: 'تمت الإضافة', customize: 'خصصي هالقطعة', customizeShort: 'خصصيها', retry: 'حاولي مرة ثانية',
    errorTitle: 'صار خطأ بسيط', errorBody: 'ما قدرنا نحمّل المحتوى الحين، حاولي مرة ثانية.',
    save: 'حفظ', saving: 'جاري الحفظ…', loading: 'جاري التحميل…', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', remove: 'إزالة', back: 'رجوع', next: 'التالي',
    optional: 'اختياري', free: 'مجاني', viewAll: 'عرض الكل', photoSlot: 'الصورة قريباً', colorPreview: 'معاينة اللون',
    required: 'هذا الحقل مطلوب', phoneInvalid: 'اكتبي رقم كويتي صحيح: ٨ أرقام يبدأ بـ ٥ أو ٦ أو ٩',
    emailInvalid: 'اكتبي بريد إلكتروني صحيح', addedToast: 'انضافت لسلتج', favAdded: 'انحفظت في المفضلة', favRemoved: 'انشالت من المفضلة',
    genericError: 'صار خطأ، حاولي مرة ثانية.', color: 'اللون', fabric: 'القماش', fit: 'القصّة', monogram: 'الحروف', piece: 'القطعة', quantity: 'الكمية',
    goHome: 'الرجوع للرئيسية', from: 'من',
  },
  home: {
    eyebrow: 'أتيليه تفصيل حسب المقاس · الكويت', line: 'اختاري القطعة والقماش واللون والقصّة. نفصّلها على مقاسج بالضبط ونوصلها لباب بيتج، بدون بروفات وبدون مشاوير.',
    start: 'ابدئي التصميم', browse: 'تصفحي التصاميم', featured: 'على طاولة التفصيل هالموسم', featuredSub: 'كل قطعة تقدرين تلبسينها مثل ما هي أو تعيدين تصميمها في الاستوديو.',
    howTitle: 'من فكرتج لين باب بيتج', howSub: 'أربع خطوات، وولا مشوار.',
    s1: 'اكتشفي', s1d: 'تصفحي المجموعة أو ابدئي من باترون فاضي.', s2: 'خصصي', s2d: 'اختاري القماش واللون والقصّة وحروف اسمج.',
    s3: 'قيسي', s3d: 'سبع مقاسات بس، أو نجيج البيت.', s4: 'استلمي', s4d: 'تشطيب يدوي وتوصيل خلال ٧ إلى ١٠ أيام.',
    fabricsTitle: 'أربع أقمشة مختارة لجو الكويت', fabricsSub: 'من كتان الصيف لين حرير المناسبات، وكل سعر واضح.',
    ctaTitle: 'مقاساتج. حروفج. عباية ما يلبسها غيرج.', ctaBtn: 'افتحي الاستوديو', stat1: 'أيام لين بابج', stat2: 'ألوان', stat3: 'مقاسات، مرة وحدة',
  },
  offer: {
    title: 'هدية ترحيب بسيطة', subtitle: 'سجلي بريدج وخذي خصم ١٠٪ على أول طلب. الرمز صالح لمدة ٣٠ يوم.',
    submit: 'أرسلي رمز الخصم', success: 'رمز خصم أول طلب جاهز', emailSent: 'أرسلنا الرمز إلى بريدج.',
    demoMessage: 'احتفظي بالرمز لإتمام الطلب. يظهر هني كخيار بديل إذا ما توفر إرسال البريد.',
    yourCode: 'رمزج الخاص', expires: 'صالح لغاية {{date}}', duplicate: 'هذا البريد حصل على عرض أول طلب من قبل.',
    invalid: 'الرمز غير صحيح أو منتهي أو مستخدم من قبل.', ineligible: 'عرض أول طلب غير متاح لهذا البريد.',
    applied: 'تم تطبيق خصم ١٠٪ على أول طلب', apply: 'طبقي الرمز', code: 'رمز الخصم', discount: 'خصم أول طلب',
    email: 'البريد الإلكتروني للعرض', authPrompt: 'عندج حساب؟ سجلي دخول أو أنشئي حساب. وتقدرين تكملين كضيفة.',
    signInCheckout: 'تسجيل الدخول', createCheckout: 'إنشاء حساب', guestCheckout: 'كمّلي كضيفة',
    statusUnused: 'غير مستخدم', statusUsed: 'مستخدم', statusExpired: 'منتهي', subscribers: 'عروض أول طلب',
  },
  collections: {
    title: 'تفاصيل لكل مناسبة', sub: 'إطلالات على جو المناسبة، وكل قطعة تقدرين تخلينها على ذوقج.',
    graduation: 'التخرج', work: 'الدوام', eid: 'العيد', wedding: 'ضيفة عرس',
    graduationSub: 'لمسة واثقة ليوم يستاهل تذكرينه.',
    workSub: 'قطع مريحة ومرتبة لأيام الدوام.',
    eidSub: 'قطع مناسبات مختارة لأيام تجمع الأحباب.',
    weddingSub: 'أناقة زيادة ليوم كله فرح.',
    view: 'تصفحي المجموعة', empty: 'قاعدين نضيف قطع جديدة لهالمجموعة.',
  },
  stylist: {
    title: 'منسقة أزياؤج الشخصية', sub: 'قولي لنا وين رايحة، وننسق لج إطلالة كاملة من قطع تفصال المتوفرة الحين.',
    occasion: 'شنو مناسبتج؟', custom: 'أو وصفيها بكلامج', customPh: 'عشا التخرج وقت الغروب…',
    graduation: 'التخرج', work: 'الدوام', eid: 'العيد', wedding: 'ضيفة عرس',
    suggest: 'نسقي إطلالتي', working: 'جاري تنسيق إطلالة لج…', result: 'إطلالة مختارة لج',
    customize: 'عدلي تصميم هالإطلالة', choosePrimary: 'اختاري القطعة اللي تبين تبدين فيها',
    noLook: 'ما قدرنا نجهز إطلالة هالمرة.', note: 'الاقتراحات تعتمد على القطع المتوفرة فقط. تشوفين سعر ولون كل قطعة.',
  },
  undertoneColors: {
    title: 'ألوان الإطلالة حسب الأندرتون', subtitle: 'اختاري ألوان تبرز جمال أندرتون بشرتج مع لوحة ألوان مباشرة ونصائح واضحة.',
    homeTitle: 'اكتشفي ألوان أندرتون بشرتج', homeSub: 'اختاري دافي أو بارد أو محايد عشان تشوفين لوحة ألوان مباشرة ونصائح لإطلالتج.', homeAction: 'اكتشفي ألوان الأندرتون',
    choose: 'اختاري أندرتون بشرتج', warm: 'دافي', cool: 'بارد', neutral: 'محايد',
    warmDesc: 'لمحات ذهبية أو خوخية أو زيتونية', coolDesc: 'لمحات وردية أو حمراء أو زرقاء', neutralDesc: 'توازن بين اللمحات الدافية والباردة',
    seedColor: 'اللون الأساسي', quizOpen: 'مو متأكدة؟', quizTitle: 'حددي أندرتون بشرتج', quizIntro: 'جاوبي على هالأسئلة الثلاثة عشان نبدأ بتقدير مبدئي.',
    veinQuestion: 'شنو لون عروقج؟', veinGreen: 'خضراء', veinBlue: 'زرقاء أو بنفسجية', veinUnsure: 'مو متأكدة',
    jewelryQuestion: 'أي لون إكسسوارات يليق عليج أكثر؟', jewelryGold: 'ذهبي', jewelrySilver: 'فضي', jewelryBoth: 'الاثنين',
    sunQuestion: 'شلون تتفاعل بشرتج مع الشمس؟', sunTan: 'تسمر بسهولة', sunBurn: 'تحمر أو تحترق أول', sunVariable: 'على حسب',
    quizResult: 'الأندرتون الأقرب لج', quizResultBody: 'هذا دليل سريع، مو فحص نهائي.', useResult: 'استخدمي هالنتيجة', restartQuiz: 'ابدئي من جديد',
    paletteTitle: 'لوحة ألوان مباشرة', palettePrompt: 'اختاري أندرتون عشان نجهز لج لوحة ألوان.', liveData: 'بيانات مباشرة من The Color API',
    aiTitle: 'دليل ألوان تفصال لج', recommendation: 'أفضل ألوان الإطلالة', why: 'ليش تناسبج', avoidTitle: 'ألوان يفضل تتجنبينها', avoidReason: 'ليش نتجنبها',
    thinking: 'نختار لج تناغم الألوان…', loadingPalette: 'جاري تجهيز لوحة الألوان المباشرة…', hexLabel: 'HEX',
    retry: 'حاولي مرة ثانية',
    errors: {
      missingKey: 'نصيحة الألوان تحتاج إضافة OPENROUTER_API_KEY في أسرار Replit.',
      invalidKey: 'مفتاح OpenRouter غير مقبول. تأكدي من OPENROUTER_API_KEY في أسرار Replit.',
      aiRateLimit: 'دليل الألوان مشغول الحين، انتظري شوي وحاولي مرة ثانية.',
      aiTimeout: 'تأخر دليل الألوان بالرد، حاولي مرة ثانية.',
      aiUnavailable: 'نصيحة الألوان مو متاحة الحين، حاولي مرة ثانية.',
      colorRateLimit: 'لوحات الألوان المباشرة مشغولة الحين، انتظري شوي وحاولي مرة ثانية.',
      colorTimeout: 'تأخر تحميل لوحة الألوان، حاولي مرة ثانية.',
      colorUnavailable: 'خدمة الألوان المباشرة مو متاحة الحين، حاولي مرة ثانية.',
    },
  },
  beauty: {
    title: 'كملي الإطلالة', sub: 'ألوان متناسقة تكمل إطلالتج وتتغير كل ما اخترتي لون جديد.',
    makeup: 'ألوان المكياج', hijab: 'لون الحجاب', mood: 'تناغم ألوان مع {{color}}.',
    picks: {
      Plum: ['وردي توتي · موف هادي', 'وردي خفيف · تاوب دافي'],
      Midnight: ['وردي خشبي · شامبين', 'عاجي لؤلؤي · كحلي'],
      Sand: ['خوخي دافي · برونزي', 'كريمي · كاكاو هادي'],
      Olive: ['وردي نيود · برونزي', 'حليبي · زيتوني هادي'],
      Blush: ['وردي بتلات · شامبين هادي', 'عاجي دافي · وردي'],
      Ivory: ['وردي ناعم · تاوب دافي', 'عاجي · زيتوني هادي'],
      Onyx: ['وردي كلاسيكي · ذهبي هادي', 'شامبين · برقوقي غامق'],
      Cocoa: ['وردي دافي · نحاسي', 'رملي هادي · كريمي دافي'],
    },
  },
  sizeEstimate: {
    title: 'قدري مقاسي', sub: 'ابدئي بتقدير من الطول والوزن، وبعدها عدلي الأرقام تحت.',
    height: 'الطول (سم)', weight: 'الوزن (كجم)', estimate: 'قدري مقاساتي',
    disclaimer: 'هذا تقدير مبدئي تقريبي، مو مسح للجسم ولا مقاسات تفصيل. راجعي وعدلي كل رقم قبل الحفظ.',
    invalid: 'اكتبي طول من ١٤٠ إلى ١٩٥ سم ووزن من ٣٥ إلى ١٥٠ كجم.',
    filled: 'انضافت المقاسات التقديرية تحت. راجعي وعدلي كل رقم قبل الحفظ.',
  },
  reviews: {
    title: 'تجارب عميلاتنا', verified: 'استلام موثّق', count: '{{count}} تقييم',
    leave: 'شاركي تجربتج', order: 'اختاري طلب وصلج', rating: 'تقييمج',
    comment: 'ملاحظة للعميلة الياية', commentPh: 'شلون كان المقاس والقماش؟',
    submit: 'أرسلي تقييمج', sending: 'جاري الإرسال…', saved: 'مشكورة على تقييمج.',
    noReviews: 'ما في تقييمات للحين. كوني أول وحدة تشارك تجربتها بعد الاستلام.',
    needDelivered: 'التقييم متاح بعد ما تتغير حالة طلبج إلى تم التوصيل.',
    login: 'سجلي دخول عشان تكتبين تقييم', already: 'سبق وقيّمتي هالقطعة من نفس الطلب.',
    stars: '{{count}} من ٥ نجوم',
  },
  shop: { title: 'المجموعة', sub: 'ابحثي بالعربي أو الإنجليزي، وخليها على ذوقج.', search: 'ابحثي عن قطعة، قماش، لون…', all: 'الكل', sort: 'الترتيب', newest: 'الأحدث', low: 'السعر: من الأقل', high: 'السعر: من الأعلى', results: '{{n}} قطعة', emptyTitle: 'ما لقينا شي مطابق', emptyBody: 'جربي كلمة ثانية، امسحي الفلاتر، أو صممي اللي في بالج بالضبط.', clear: 'مسح الفلاتر' },
  product: { notFound: 'هالقطعة ما عادت متوفرة.', colors: 'الألوان المتوفرة', related: 'يمكن يعجبج بعد', zoom: 'اضغطي للتكبير', details: 'التفاصيل', madeToMeasure: 'تتفصل على مقاسج · ٧–١٠ أيام', favorite: 'أضيفي للمفضلة', unfavorite: 'شيلي من المفضلة' },
  studio: {
    title: 'استوديو التصميم', sub: 'كل اختيار يغيّر المعاينة والسعر فوراً.', step: 'الخطوة {{n}} من ٥',
    t1: 'اختاري القطعة', t2: 'اختاري القماش', t3: 'اختاري اللون', t4: 'اختاري القصّة', t5: 'أضيفي حروفج',
    monoHint: 'لين ٣ حروف، عربي أو إنجليزي. تطريز بنفس اللون. +٣ د.ك', monoPh: 'مثلاً ن.ع أو SAR', monoInvalid: 'حروف بس، لين ٣ (عربي أو إنجليزي)',
    summary: 'تصميمج', total: 'المجموع', addDesign: 'أضيفي تصميمي للسلة', update: 'حدّثي تصميمي', noMono: 'بدون حروف', livePreview: 'معاينة مباشرة',
    illustration: 'رسم توضيحي لتصميمج', basedOn: 'مبني على', editing: 'تعدلين تصميم من سلتج',
    slim: 'قريبة من الجسم وخطوطها حادة', regular: 'قصتنا الكلاسيكية، مريحة', relaxed: 'واسعة وانسيابية',
  },
  bags: {
    title: 'صممي شنطتج', sub: 'اختاري الشكل والخامة واللمسات الأخيرة. السعر يتحدث مع كل اختيار.',
    preview: 'معاينة مباشرة', chooseStyle: 'اختاري الموديل', chooseMaterial: 'اختاري الخامة', chooseColor: 'اختاري اللون',
    chooseHardware: 'اختاري لون المعدن', chooseStrap: 'اختاري الحزام', personalize: 'ضيفي لمستج',
    monogram: 'الأحرف', monogramPh: 'مثلاً SAR', monogramHint: 'اختياري · لين ٣ حروف عربي أو إنجليزي · +٣ د.ك', noMonogram: 'بدون أحرف',
    matchOutfit: 'نسّقيها مع لبسي', noOutfit: 'أضيفي إطلالة للسلة أول عشان نطابق لونها.',
    matched: 'طابقنا لون الشنطة مع إطلالتج.', summary: 'شنطتج', total: 'الإجمالي',
    add: 'أضيفي شنطتي للسلة', update: 'حدّثي شنطتي', editing: 'تعدلين شنطة من سلتج',
    customize: 'صممي هالشنطة', notAvailable: 'موديلات الشنط مو متوفرة الحين. حاولي مرة ثانية.',
  },
  meas: {
    title: 'مقاساتج', sub: 'قيسي مرة وحدة، ونحفظها لكل طلباتج الجاية.', tabEnter: 'أدخلي مقاساتي', tabVisit: 'احجزي زيارة منزلية',
    height: 'الطول', chest: 'الصدر', waist: 'الخصر', hips: 'الأرداف', shoulder: 'عرض الكتف', sleeve: 'طول الكم', inseam: 'طول الساق الداخلي',
    gheight: 'وقفي مستقيمة بدون نعال، من أعلى الراس لين الأرض.', gchest: 'حول أعرض منطقة في الصدر، والمتر مستوي.', gwaist: 'حول أضيق منطقة في الخصر.', ghips: 'حول أعرض منطقة في الأرداف.', gshoulder: 'من طرف الكتف للطرف الثاني من ورا.', gsleeve: 'من طرف الكتف لين عظمة الرسغ.', ginseam: 'من أعلى الفخذ من الداخل لين الكاحل.',
    range: 'اكتبي رقم بين {{min}} و {{max}} سم', save: 'احفظي المقاسات', saved: 'انحفظت المقاسات', savedAccount: 'انحفظت في حسابج للمرات الجاية', savedGuest: 'انحفظت على هالجهاز. سجلي دخول عشان تنحفظ في حسابج.',
    visitTitle: 'نجيج لين البيت', visitSub: 'خياطة تفصال تزورج في أي منطقة بالكويت، مجاناً.', date: 'التاريخ', slot: 'الوقت', area: 'المنطقة', phone: 'رقم الهاتف', book: 'احجزي زيارتي', booked: 'انحجزت الزيارة', bookedFor: 'الخياطة بتزورج يوم {{date}}، {{slot}}، في {{area}}.', dateInvalid: 'اختاري تاريخ من باچر وطالع',
    have: 'المقاسات محفوظة', haveVisit: 'الزيارة محجوزة', continue: 'كملي للسلة', chooseArea: 'اختاري منطقتج', cm: 'سم',
  },
  cart: { title: 'سلتج', empty: 'سلتج تنتظرج', emptyBody: 'ابدئي بقطعة من المجموعة، أو صممي وحدة من الصفر.', subtotal: 'المجموع الفرعي', delivery: 'التوصيل', total: 'الإجمالي', freeOver: 'توصيل مجاني للطلبات فوق ٥٠ د.ك', addMore: 'أضيفي {{amount}} وتصير التوصيلة مجانية', checkout: 'إتمام الطلب', viewBag: 'عرض السلة كاملة', custom: 'تصميم خاص', needMeas: 'قبل إتمام الطلب، أضيفي مقاساتج أو احجزي زيارة منزلية.', addMeas: 'أضيفي المقاسات', ready: 'المقاسات جاهزة', visitReady: 'الزيارة محجوزة', continue: 'كملي التسوق' },
  checkout: {
    title: 'إتمام الطلب', delivery: 'بيانات التوصيل', name: 'الاسم الكامل', phone: 'رقم الموبايل', governorate: 'المحافظة', area: 'المنطقة', block: 'القطعة', street: 'الشارع', building: 'المبنى / المنزل', notes: 'ملاحظات الطلب', notesPh: 'أي شي تبين الخياطة تعرفه؟',
    payment: 'طريقة الدفع', demo: 'وضع تجريبي: ما راح يتم خصم أي مبلغ.', place: 'أكدي الطلب', placing: 'جاري تأكيد طلبج…', summary: 'ملخص الطلب', choose: 'اختاري…', blocked: 'خطوة وحدة قبل إتمام الطلب', blockedBody: 'نحتاج مقاساتج أو زيارة منزلية محجوزة عشان نفصّل قطعج.',
    nameInvalid: 'اكتبي اسمج (حرفين على الأقل)', areaInvalid: 'اختاري منطقتج', govInvalid: 'اختاري المحافظة', paidWith: 'الدفع',
  },
  conf: { title: 'شكراً لج، طلبج وصلنا', sub: 'الأتيليه استلم طلبج، وتقدرين تتابعين كل مرحلة فيه.', number: 'رقم الطلب', eta: 'التوصيل المتوقع', notFound: 'ما لقينا هالطلب على هالجهاز.', track: 'تابعي من حسابي', keep: 'كملي التسوق', demo: 'طلب تجريبي: ما تم خصم أي مبلغ.' },
  account: {
    title: 'حسابي', signIn: 'تسجيل الدخول', register: 'إنشاء حساب', email: 'البريد الإلكتروني', password: 'كلمة المرور', name: 'الاسم', pwHint: 'من ١٠ إلى ٧٢ حرف', pwInvalid: 'كلمة المرور لازم تكون من ١٠ إلى ٧٢ حرف',
    welcome: 'هلا والله، {{name}}', logout: 'تسجيل الخروج', profile: 'الملف الشخصي', measurements: 'المقاسات', favorites: 'المفضلة', orders: 'الطلبات', profileSaved: 'انحفظ الملف الشخصي',
    noMeas: 'ما في مقاسات للحين', noMeasBody: 'أضيفيها مرة وحدة وكل طلب بيكون على مقاسج.', update: 'حدّثي المقاسات', noOrders: 'ما عندج طلبات للحين', noOrdersBody: 'أول قطعة تتفصل لج بتطلع هني.',
    noFavs: 'ما عندج مفضلة للحين', noFavsBody: 'اضغطي القلب على أي قطعة عشان تنحفظ هني.', refresh: 'تحديث', placed: 'انطلب {{date}}', authSub: 'احفظي مقاساتج ومفضلتج وتابعي كل طلب.', loggedOut: 'تم تسجيل الخروج',
    confirmEmail: 'راجعي بريدج واضغطي رابط التأكيد، وبعدها تقدرين تسجلين الدخول.', signInRequired: 'سجلي الدخول عشان تحفظين المفضلة والمقاسات.',
    authMigrationNotice: 'كلمات المرور القديمة ما انتقلت. أنشئي حساب بنفس البريد واختاري كلمة مرور جديدة؛ البريد المؤكد يربط السجل القديم المتاح.',
    authRateLimit: 'رسائل إنشاء الحساب محدودة مؤقتاً. انتظري شوي وحاولي مرة ثانية.',
    authCredentialsInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    authAlreadyExists: 'في حساب مسجل بهالبريد. سجلي الدخول بداله.',
  },
  favs: { title: 'المفضلة', sub: 'القطع اللي في بالج.', guest: 'محفوظة على هالجهاز. سجلي دخول عشان تنحفظ في كل مكان.' },
  about: {
    title: 'أتيليه كامل في تلفونج', p1: 'بدت تفصال من إحباط بسيط: ثلاث مشاوير للخياط عشان بليزر وحدة. كنا نبي إحساس الأتيليه الخاص، بدون زحمة وبدون انتظار.',
    p2: 'كل قطعة تتفصل في الكويت على مقاسج، بأقمشة مختارة لجونا ومناسباتنا. انتي تصممين، وخياطاتنا يحققونها.', faq: 'أسئلة وأجوبتها',
    q1: 'كم يحتاج التوصيل؟', a1: 'كل قطعة تتفصل لج خصيصاً، فالتوصيل ياخذ من ٧ إلى ١٠ أيام لأي مكان في الكويت. التوصيل مجاني فوق ٥٠ د.ك، وغير جذي ٢ د.ك.',
    q2: 'شلون إذا ما ضبط المقاس؟', a2: 'إذا ما ضبطت مثل ما وعدناج، نعدلها مجاناً خلال ١٤ يوم من التوصيل. بس راسلينا على انستقرام @tafsal.kw.',
    q3: 'شنو الأقمشة اللي تستخدمونها؟', a3: 'كتان للصيف، كريب لانسدال يومي، صوف للتفصيل المتماسك، وحرير للمناسبات. وكل قماش سعره واضح في الاستوديو.',
    q4: 'شلون أدفع؟', a4: 'كي نت، بطاقة ائتمان أو الدفع عند الاستلام. المتجر حالياً في وضع تجريبي، فما يتم خصم أي مبلغ.',
    q5: 'تقدرون تاخذون مقاساتي؟', a5: 'أكيد. احجزي زيارة منزلية مجانية وتجيج الخياطة في الوقت اللي يناسبج.',
  },
  admin: {
    title: 'لوحة الأتيليه', restricted: 'هالقسم لفريق تفصال', restrictedBody: 'سجلي دخول بحساب إداري عشان تكملين.', stats: 'نظرة عامة', products: 'المنتجات', orders: 'الطلبات',
    totalOrders: 'إجمالي الطلبات', revenue: 'الإيرادات', best: 'القطعة الأكثر مبيعاً', none: 'ما في طلبات للحين', newProduct: 'منتج جديد', editProduct: 'تعديل المنتج',
    nameEn: 'الاسم (إنجليزي)', nameAr: 'الاسم (عربي)', descEn: 'الوصف (إنجليزي)', descAr: 'الوصف (عربي)', category: 'الفئة', mainFabric: 'القماش الأساسي', otherFabrics: 'الأقمشة المتاحة', price: 'السعر (د.ك)', colors: 'الألوان', featured: 'مميز في الرئيسية',
    images: 'الصور', upload: 'ارفعي صور', uploading: 'جاري الرفع…', imgColor: 'اللون الظاهر', anyColor: 'كل الألوان / أساسية', noImages: 'خانة الصور فاضية. ارفعي صور بدال الخلفية الوردية.',
    deleteTitle: 'تحذفين هالمنتج؟', deleteBody: 'بيختفي من المتجر على طول.', created: 'انضاف المنتج', updated: 'تحدّث المنتج', deleted: 'انحذف المنتج', statusUpdated: 'تحدّثت الحالة',
    all: 'الكل', customer: 'العميلة', address: 'العنوان', items: 'القطع', visit: 'زيارة منزلية #{{id}}', noMeas: 'ما في مقاسات مرفقة', emptyOrders: 'ما في طلبات بهالحالة', priceInvalid: 'السعر لازم يكون بين ١ و ١٠٠٠', colorsInvalid: 'اختاري لون واحد على الأقل', fieldInvalid: 'مطلوب باللغتين',
  },
  nf: { title: 'هالصفحة ما تفصّلت', body: 'الباترون اللي تدورين عليه مو موجود، أو انتقل لمكان ثاني.' },
  footer: { tagline: 'أزياء محتشمة تتفصل على مقاسج في الكويت.', shop: 'تسوقي', help: 'مساعدة', rights: 'جميع الحقوق محفوظة.', copyright: '© {{year}} تفصال. تصميم وتطوير آيات أكبر' },
  status: { title: 'حالة الطلب' },
};

const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('tafsal.lang')) || 'ar';

function apply(l: string) {
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  localStorage.setItem('tafsal.lang', l);
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: saved,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});
apply(saved);
i18n.on('languageChanged', apply);

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function useL() {
  const { t, i18n: inst } = useTranslation();
  const isAr = inst.language === 'ar';
  return {
    t,
    isAr,
    pick: (enText: string, arText: string) => (isAr ? arText : enText),
    kd: (n: number) => (isAr ? `${fmt(n)} د.ك` : `${fmt(n)} KD`),
    date: (d: string) => new Date(d).toLocaleDateString(isAr ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    toggle: () => inst.changeLanguage(isAr ? 'en' : 'ar'),
  };
}

export function usePageMeta(titleEn: string, titleAr: string, descEn?: string, descAr?: string) {
  const { isAr } = useL();
  useEffect(() => {
    document.title = `${isAr ? titleAr : titleEn} | ${isAr ? 'تفصال' : 'Tafsal'}`;
    const d = isAr ? descAr : descEn;
    if (d) document.querySelector('meta[name="description"]')?.setAttribute('content', d);
  }, [isAr, titleEn, titleAr, descEn, descAr]);
}

export default i18n;
