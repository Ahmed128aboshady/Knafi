// KNAFI Food Menu Dataset (Bilingual)

const MENU_ITEMS = [
    {
        id: "toasted-milk-kunafa",
        title_ar: "كنافة الحليب المحموس",
        title_en: "Toasted Milk Kunafa",
        category: "signature",
        badge_ar: "الأكثر مبيعاً",
        badge_en: "Best Seller",
        badgeClass: "badge-gold",
        rating: "4.9",
        desc_ar: "كنافتنا الخاصة والمبتكرة بطبقة غنية من الحليب المحموس والقشطة البلدي الفاخرة، تقدم مقرمشة وساخنة مع القطر العطري.",
        desc_en: "Our signature innovative Kunafa with a rich layer of toasted milk and premium fresh local cream, served hot and crispy.",
        price: 35.00,
        image: "assets/toasted-milk.png"
    },
    {
        id: "classic-cheese-kunafa",
        title_ar: "كنافة الجبن النابلسية",
        title_en: "Nabulsi Cheese Kunafa",
        category: "classic",
        badge_ar: "تقليدية",
        badge_en: "Traditional",
        badgeClass: "badge-classic",
        rating: "4.8",
        desc_ar: "الكنافة الكلاسيكية الفاخرة بالجبنة النابلسية والعكاوية الممتدة، تُخبز على الأصول وتقدم ساخنة.",
        desc_en: "Traditional premium Kunafa baked with stretchy Nabulsi and Akkawi cheese, prepared to perfection and served warm.",
        price: 28.00,
        image: "assets/hero-kunafa.png"
    },
    {
        id: "classic-cream-kunafa",
        title_ar: "كنافة القشطة البلدي",
        title_en: "Fresh Cream Kunafa",
        category: "classic",
        badge_ar: "طازجة يومياً",
        badge_en: "Fresh Daily",
        badgeClass: "badge-classic",
        rating: "4.7",
        desc_ar: "كنافة ناعمة أو خشنة حسب اختيارك محشوة بالقشطة الطازجة الغنية والمحضرة يومياً في معملنا الخاص.",
        desc_en: "Soft or rough style Kunafa filled with rich fresh local cream, prepared daily in our kitchen.",
        price: 26.00,
        image: "assets/hero-kunafa.png"
    },
    {
        id: "mini-assortment",
        title_ar: "تشكيلة ميني كنافة",
        title_en: "Mini Kunafa Assortment",
        category: "mini",
        badge_ar: "جديد",
        badge_en: "New",
        badgeClass: "badge-red",
        rating: "4.9",
        desc_ar: "صينية تحتوي على 12 قطعة ميني كنافة منوعة بنكهات فاخرة: الفستق، النوتيلا، لوتس، والجبنة الكلاسيكية.",
        desc_en: "A platter of 12 bite-sized mini Kunafas with premium toppings: Pistachio, Nutella, Lotus, and Classic Cheese.",
        price: 45.00,
        image: "assets/mini-kunafa.png"
    },
    {
        id: "arabic-coffee",
        title_ar: "دلة قهوة سعودية",
        title_en: "Saudi Arabic Coffee",
        category: "drinks",
        badge_ar: "رفيق الكنافة",
        badge_en: "Kunafa Companion",
        badgeClass: "badge-gold",
        rating: "4.9",
        desc_ar: "قهوة شقراء فاخرة بهيل هرري فواح وزعفران، تُحضر وتقدم طازجة في الدلة التقليدية، تكفي 3-4 أشخاص.",
        desc_en: "Premium blonde Saudi coffee brewed with fragrant cardamom and saffron, served in a traditional Dallah. Serves 3-4.",
        price: 15.00,
        image: "assets/logo.png"
    },
    {
        id: "mint-tea",
        title_ar: "كوب شاي تلقيمة بالنعناع",
        title_en: "Mint Cup Tea",
        category: "drinks",
        badge_ar: "منعش",
        badge_en: "Refreshing",
        badgeClass: "badge-classic",
        rating: "4.6",
        desc_ar: "شاي أحمر خشن مخدر على الجمر مع وريقات النعناع الحساوي الطازج لراحة وحلاوة بعد وجبتك.",
        desc_en: "Red loose leaf tea slow-brewed over charcoal, served with fresh aromatic local mint leaves.",
        price: 5.00,
        image: "assets/logo.png"
    }
];

window.KNAFI_MENU = MENU_ITEMS;
