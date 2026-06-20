// KNAFI Shopping Cart & Checkout Manager (Bilingual)

const CART_STORAGE_KEY = "knafi_cart_state";
const PROMO_CODES = {
    "KNAFI10": 0.10, // 10% off
    "FREE_DELIVERY": "free_delivery", // free delivery
    "KNAFI5": 5.00 // 5 SAR off
};

class CartManager {
    constructor() {
        this.items = this.loadCart() || [];
        this.activePromo = null;
        this.deliveryCost = 15.00; // Default delivery charge
        this.deliveryMethod = "delivery"; // 'delivery' or 'pickup'
        this.discountAmount = 0.00;
        
        // DOM Elements
        this.cartBadge = document.getElementById("cart-badge");
        this.cartBadgeMobile = document.getElementById("cart-badge-mobile");
        this.cartCount = document.getElementById("cart-count");
        this.cartSubtotal = document.getElementById("cart-subtotal");
        this.cartTotal = document.getElementById("cart-total");
        this.cartDiscount = document.getElementById("cart-discount");
        this.discountRow = document.getElementById("discount-row");
        this.cartItemsList = document.getElementById("cart-items-list");
        this.emptyCartState = document.getElementById("empty-cart-state");
        this.cartFooter = document.getElementById("cart-drawer-footer");
        
        // Checkout Elements
        this.checkoutSubtotal = document.getElementById("checkout-subtotal");
        this.checkoutTotal = document.getElementById("checkout-total");
        this.checkoutDiscountVal = document.getElementById("checkout-discount-val");
        this.checkoutDiscountRow = document.getElementById("checkout-discount-row");
        this.checkoutDeliveryCost = document.getElementById("checkout-delivery-cost");
        this.checkoutDeliveryRow = document.getElementById("checkout-delivery-row");
        this.checkoutSummaryItems = document.getElementById("checkout-summary-items");
    }

    loadCart() {
        try {
            const data = localStorage.getItem(CART_STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error("Could not load cart from localStorage", e);
            return [];
        }
    }

    saveCart() {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
        } catch (e) {
            console.error("Could not save cart to localStorage", e);
        }
        this.updateBadges();
    }

    updateBadges() {
        const count = this.getCartCount();
        
        if (this.cartBadge) {
            this.cartBadge.textContent = count;
            if (count > 0) this.cartBadge.classList.add("has-items");
            else this.cartBadge.classList.remove("has-items");
        }
        
        if (this.cartBadgeMobile) {
            this.cartBadgeMobile.textContent = count;
            if (count > 0) this.cartBadgeMobile.classList.add("has-items");
            else this.cartBadgeMobile.classList.remove("has-items");
        }
        
        if (this.cartCount) {
            this.cartCount.textContent = count;
        }
    }

    getCartCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    getCartSubtotal() {
        return this.items.reduce((sum, item) => sum + (item.totalPrice * item.quantity), 0);
    }

    calculateTotal() {
        const subtotal = this.getCartSubtotal();
        this.discountAmount = 0.00;
        let delivery = this.deliveryMethod === "delivery" ? this.deliveryCost : 0.00;

        if (this.activePromo) {
            const promoVal = PROMO_CODES[this.activePromo];
            if (typeof promoVal === "number" && promoVal < 1.0) {
                this.discountAmount = subtotal * promoVal;
            } else if (typeof promoVal === "number") {
                this.discountAmount = Math.min(subtotal, promoVal);
            } else if (promoVal === "free_delivery") {
                delivery = 0.00;
                this.discountAmount = 0.00;
            }
        }

        const total = Math.max(0, subtotal - this.discountAmount + delivery);
        return {
            subtotal,
            discount: this.discountAmount,
            delivery,
            total
        };
    }

    addToCart(itemData) {
        // itemData: { id, title_ar, title_en, size, sizeLabel_ar, sizeLabel_en, extras, extrasPrice, basePrice, totalPrice, quantity, image }
        const existingIndex = this.items.findIndex(item => 
            item.id === itemData.id && 
            item.size === itemData.size && 
            JSON.stringify(item.extras) === JSON.stringify(itemData.extras)
        );

        if (existingIndex > -1) {
            this.items[existingIndex].quantity += itemData.quantity;
        } else {
            this.items.push(itemData);
        }

        this.saveCart();
        this.renderCart();
        this.triggerFlyingCartAnimation(itemData.id);
    }

    removeFromCart(index) {
        if (index > -1 && index < this.items.length) {
            this.items.splice(index, 1);
            this.saveCart();
            this.renderCart();
        }
    }

    updateQuantity(index, quantity) {
        if (index > -1 && index < this.items.length) {
            if (quantity <= 0) {
                this.removeFromCart(index);
            } else {
                this.items[index].quantity = quantity;
                this.saveCart();
                this.renderCart();
            }
        }
    }

    // Helper to format prices bilingually
    formatPrice(amount) {
        const lang = window.app ? window.app.currentLang : "ar";
        if (lang === "ar") {
            return `${amount.toFixed(2)} ر.س`;
        } else {
            return `${amount.toFixed(2)} SAR`;
        }
    }

    applyPromoCode(code) {
        const cleanCode = code.trim().toUpperCase();
        const lang = window.app ? window.app.currentLang : "ar";
        
        if (PROMO_CODES[cleanCode] !== undefined) {
            this.activePromo = cleanCode;
            this.renderCart();
            const msg = lang === "ar" ? "تم تطبيق كود الخصم بنجاح!" : "Promo code applied successfully!";
            return { success: true, message: msg };
        } else {
            const msg = lang === "ar" ? "كود الخصم غير فعال أو منتهي الصلاحية" : "Invalid or expired promo code";
            return { success: false, message: msg };
        }
    }

    renderCart() {
        this.updateBadges();
        const lang = window.app ? window.app.currentLang : "ar";
        
        if (this.items.length === 0) {
            this.emptyCartState.style.display = "flex";
            this.cartItemsList.style.display = "none";
            this.cartFooter.style.display = "none";
            return;
        }

        this.emptyCartState.style.display = "none";
        this.cartItemsList.style.display = "flex";
        this.cartFooter.style.display = "block";

        this.cartItemsList.innerHTML = "";
        const calc = this.calculateTotal();

        this.items.forEach((item, index) => {
            const itemTitle = lang === "ar" ? item.title_ar : item.title_en;
            const sizeLabel = lang === "ar" ? item.sizeLabel_ar : item.sizeLabel_en;
            
            const extrasText = item.extras.length > 0 
                ? item.extras.map(e => (lang === "ar" ? e.label_ar : e.label_en)).join(" + ")
                : (lang === "ar" ? "بدون إضافات" : "No extras");
                
            const optionTitleLabel = lang === "ar" ? "الحجم" : "Size";
            const extraTitleLabel = lang === "ar" ? "الإضافات" : "Extras";

            const itemHTML = `
                <div class="cart-item" data-index="${index}">
                    <div class="cart-item-img-wrapper">
                        <img src="${item.image}" alt="${itemTitle}" class="cart-item-img">
                    </div>
                    <div class="cart-item-details">
                        <div>
                            <h4 class="cart-item-title">${itemTitle}</h4>
                            <p class="cart-item-options">${optionTitleLabel}: ${sizeLabel} | ${extraTitleLabel}: ${extrasText}</p>
                        </div>
                        <div class="cart-item-footer">
                            <span class="cart-item-price">${this.formatPrice(item.totalPrice * item.quantity)}</span>
                            <div class="quantity-controller">
                                <button class="btn-qty-minus" onclick="window.cart.updateQuantity(${index}, ${item.quantity - 1})" aria-label="decrease quantity">
                                    <i data-lucide="minus"></i>
                                </button>
                                <span class="qty-display">${item.quantity}</span>
                                <button class="btn-qty-plus" onclick="window.cart.updateQuantity(${index}, ${item.quantity + 1})" aria-label="increase quantity">
                                    <i data-lucide="plus"></i>
                                </button>
                            </div>
                            <button class="btn-remove-item" onclick="window.cart.removeFromCart(${index})" aria-label="remove item">
                                <i data-lucide="trash-2"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            this.cartItemsList.insertAdjacentHTML("beforeend", itemHTML);
        });

        this.cartSubtotal.textContent = this.formatPrice(calc.subtotal);
        this.cartTotal.textContent = this.formatPrice(calc.total);

        if (calc.discount > 0 || (this.activePromo && PROMO_CODES[this.activePromo] === "free_delivery")) {
            this.discountRow.style.display = "flex";
            if (PROMO_CODES[this.activePromo] === "free_delivery") {
                this.cartDiscount.textContent = lang === "ar" ? "توصيل مجاني" : "Free Delivery";
            } else {
                this.cartDiscount.textContent = `-${this.formatPrice(calc.discount)}`;
            }
        } else {
            this.discountRow.style.display = "none";
        }

        lucide.createIcons();
    }

    renderCheckoutSummary() {
        const calc = this.calculateTotal();
        const lang = window.app ? window.app.currentLang : "ar";
        this.checkoutSummaryItems.innerHTML = "";

        this.items.forEach(item => {
            const itemTitle = lang === "ar" ? item.title_ar : item.title_en;
            const sizeLabel = lang === "ar" ? item.sizeLabel_ar : item.sizeLabel_en;
            const extrasText = item.extras.length > 0 
                ? ` (${item.extras.map(e => (lang === "ar" ? e.label_ar : e.label_en)).join(" + ")})`
                : "";
            
            const rowHTML = `
                <div class="summary-item-row">
                    <div class="summary-item-name">
                        <span class="highlight">${item.quantity}x</span>
                        <span>${itemTitle} - ${sizeLabel}${extrasText}</span>
                    </div>
                    <span class="summary-item-price">${this.formatPrice(item.totalPrice * item.quantity)}</span>
                </div>
            `;
            this.checkoutSummaryItems.insertAdjacentHTML("beforeend", rowHTML);
        });

        this.checkoutSubtotal.textContent = this.formatPrice(calc.subtotal);
        this.checkoutTotal.textContent = this.formatPrice(calc.total);
        
        if (this.deliveryMethod === "pickup") {
            this.checkoutDeliveryCost.textContent = lang === "ar" ? "استلام مجاني" : "Free Pickup";
            this.checkoutDeliveryCost.classList.add("highlight");
        } else {
            if (this.activePromo === "FREE_DELIVERY") {
                this.checkoutDeliveryCost.textContent = lang === "ar" ? "مجاني (كود)" : "Free (Promo)";
                this.checkoutDeliveryCost.classList.add("highlight");
            } else {
                this.checkoutDeliveryCost.textContent = this.formatPrice(calc.delivery);
                this.checkoutDeliveryCost.classList.remove("highlight");
            }
        }

        if (calc.discount > 0) {
            this.checkoutDiscountRow.style.display = "flex";
            this.checkoutDiscountVal.textContent = `-${this.formatPrice(calc.discount)}`;
        } else {
            this.checkoutDiscountRow.style.display = "none";
        }
    }

    setDeliveryMethod(method) {
        this.deliveryMethod = method;
        const addressWrapper = document.getElementById("address-section-wrapper");
        const addressInput = document.getElementById("customer-address");
        
        if (method === "pickup") {
            addressWrapper.style.display = "none";
            addressInput.removeAttribute("required");
        } else {
            addressWrapper.style.display = "block";
            addressInput.setAttribute("required", "required");
        }
        
        this.renderCheckoutSummary();
    }

    triggerFlyingCartAnimation(itemId) {
        const cartTrigger = document.getElementById("cart-trigger");
        const cartMobileTrigger = document.getElementById("mobile-cart-trigger");
        
        if (cartTrigger) {
            cartTrigger.classList.add("animate-bounce-short");
            setTimeout(() => cartTrigger.classList.remove("animate-bounce-short"), 1000);
        }
        if (cartMobileTrigger) {
            cartMobileTrigger.classList.add("animate-bounce-short");
            setTimeout(() => cartMobileTrigger.classList.remove("animate-bounce-short"), 1000);
        }
    }

    clearCart() {
        this.items = [];
        this.activePromo = null;
        this.saveCart();
        this.renderCart();
    }
}

window.cart = new CartManager();
window.cart.renderCart();
