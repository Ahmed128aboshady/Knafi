// KNAFI App Coordinator & UI Controller (Bilingual & Multi-Theme)

document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Theme Configuration (Light & Dark Mode)
    const themeToggleBtn = document.getElementById("btn-theme-toggle");
    
    // Load theme from storage or default to dark
    const storedTheme = localStorage.getItem("knafi_theme") || "dark";
    if (storedTheme === "light") {
        document.documentElement.classList.add("light-theme");
    } else {
        document.documentElement.classList.remove("light-theme");
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", () => {
            document.documentElement.classList.toggle("light-theme");
            const newTheme = document.documentElement.classList.contains("light-theme") ? "light" : "dark";
            localStorage.setItem("knafi_theme", newTheme);
            
            // Re-render cart and checkout items if visible to update custom currency stylings
            if (window.cart) {
                window.cart.renderCart();
                window.cart.renderCheckoutSummary();
            }
        });
    }

    // 2. Language Translation & i18n
    const langToggleBtn = document.getElementById("btn-lang-toggle");
    window.app = window.app || {};
    window.app.currentLang = localStorage.getItem("knafi_lang") || "ar";

    function translatePage() {
        const lang = window.app.currentLang;
        const dict = window.I18N_DICT[lang];
        
        // Update document attributes
        document.documentElement.setAttribute("lang", lang);
        document.documentElement.setAttribute("dir", dict.dir);

        // Update title
        document.title = lang === "ar" ? "كنافي | KNAFI - الكنافة الفاخرة" : "KNAFI | Premium Arabic Kunafa";

        // Translate static text elements with data-i18n attribute
        const elements = document.querySelectorAll("[data-i18n]");
        elements.forEach(el => {
            const key = el.getAttribute("data-i18n");
            if (dict[key]) {
                if (el.tagName === "INPUT") {
                    el.setAttribute("placeholder", dict[key]);
                } else {
                    el.innerHTML = dict[key];
                }
            }
        });

        // Translate placeholders of specific elements
        const nameInput = document.getElementById("customer-name");
        const phoneInput = document.getElementById("customer-phone");
        const addressInput = document.getElementById("customer-address");
        const newsletterInput = document.getElementById("newsletter-input");
        const promoInput = document.getElementById("promo-code-input");

        if (nameInput) nameInput.setAttribute("placeholder", dict.placeholder_name);
        if (phoneInput) phoneInput.setAttribute("placeholder", dict.placeholder_phone);
        if (addressInput) addressInput.setAttribute("placeholder", dict.placeholder_address);
        if (newsletterInput) newsletterInput.setAttribute("placeholder", dict.newsletter_placeholder);
        if (promoInput) promoInput.setAttribute("placeholder", dict.promo_placeholder);

        // Render menus & cart lists
        renderMenu();
        if (window.cart) {
            window.cart.renderCart();
            window.cart.renderCheckoutSummary();
        }
    }

    // Language Toggle Click
    if (langToggleBtn) {
        langToggleBtn.addEventListener("click", () => {
            const nextLang = window.app.currentLang === "ar" ? "en" : "ar";
            window.app.currentLang = nextLang;
            localStorage.setItem("knafi_lang", nextLang);
            translatePage();
        });
    }

    // 3. Screen Loader Dismiss
    const loader = document.getElementById("loader-screen");
    setTimeout(() => {
        if (loader) {
            loader.classList.add("fade-out");
        }
    }, 600);

    // 4. Scroll Header Effect
    const header = document.getElementById("main-header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });

    // 5. Navigation Links Routing
    const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            const targetId = link.getAttribute("data-target");
            if (targetId) {
                e.preventDefault();
                const targetSec = document.getElementById(targetId);
                if (targetSec) {
                    targetSec.scrollIntoView({ behavior: "smooth", block: "start" });
                    
                    navLinks.forEach(l => l.classList.remove("active"));
                    link.classList.add("active");
                }
            }
        });
    });

    // 6. Dynamic Menu Rendering
    const menuGrid = document.getElementById("menu-grid");
    const menuItems = window.KNAFI_MENU || [];

    function renderMenu(category = "all") {
        if (!menuGrid) return;
        menuGrid.innerHTML = "";

        const currentCategoryBtn = document.querySelector(`.category-btn.active`);
        const cat = currentCategoryBtn ? currentCategoryBtn.getAttribute("data-category") : "all";
        
        const targetCategory = category !== "all" ? category : cat;

        const filtered = targetCategory === "all" 
            ? menuItems 
            : menuItems.filter(item => item.category === targetCategory);

        const lang = window.app.currentLang;

        filtered.forEach(item => {
            const itemTitle = lang === "ar" ? item.title_ar : item.title_en;
            const itemDesc = lang === "ar" ? item.desc_ar : item.desc_en;
            const itemBadge = lang === "ar" ? item.badge_ar : item.badge_en;

            const badgeHTML = itemBadge 
                ? `<span class="food-badge ${item.badgeClass}">${itemBadge}</span>` 
                : "";

            const priceFormatted = window.cart ? window.cart.formatPrice(item.price) : `${item.price.toFixed(2)} ر.س`;

            const itemHTML = `
                <div class="food-card" data-id="${item.id}">
                    <div class="food-image-wrapper">
                        ${badgeHTML}
                        <img src="${item.image}" alt="${itemTitle}" class="food-img" loading="lazy">
                    </div>
                    <div class="food-info">
                        <div class="food-header">
                            <h3 class="food-title">${itemTitle}</h3>
                            <div class="food-rating">
                                <i data-lucide="star"></i>
                                <span>${item.rating}</span>
                            </div>
                        </div>
                        <p class="food-desc">${itemDesc}</p>
                        <div class="food-footer">
                            <span class="food-price">${priceFormatted}</span>
                            <button class="btn-add-cart" onclick="window.app.openCustomizeModal('${item.id}')" aria-label="Customize and order">
                                <i data-lucide="plus"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            menuGrid.insertAdjacentHTML("beforeend", itemHTML);
        });

        lucide.createIcons();
    }

    // Category Tabs Filtering
    const categoryButtons = document.querySelectorAll(".category-btn");
    categoryButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            categoryButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const cat = btn.getAttribute("data-category");
            renderMenu(cat);
        });
    });

    // 7. Cart Drawer Slide-out Controls
    const cartTrigger = document.getElementById("cart-trigger");
    const mobileCartTrigger = document.getElementById("mobile-cart-trigger");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartDrawerOverlay = document.getElementById("cart-drawer-overlay");
    const closeCartBtn = document.getElementById("close-cart");
    const backToMenuBtn = document.getElementById("btn-back-to-menu");

    function openCart() {
        cartDrawer.classList.add("active");
        cartDrawerOverlay.classList.add("active");
        document.body.classList.add("modal-open");
    }

    function closeCart() {
        cartDrawer.classList.remove("active");
        cartDrawerOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }

    if (cartTrigger) cartTrigger.addEventListener("click", openCart);
    if (mobileCartTrigger) mobileCartTrigger.addEventListener("click", (e) => { e.preventDefault(); openCart(); });
    if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
    if (cartDrawerOverlay) cartDrawerOverlay.addEventListener("click", closeCart);
    if (backToMenuBtn) backToMenuBtn.addEventListener("click", closeCart);

    // Apply Promo Code
    const applyPromoBtn = document.getElementById("btn-apply-promo");
    const promoInput = document.getElementById("promo-code-input");
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener("click", () => {
            const val = promoInput.value;
            if (val) {
                const res = window.cart.applyPromoCode(val);
                alert(res.message);
            }
        });
    }

    // 8. Customization Modal Config
    const prodModal = document.getElementById("product-modal");
    const prodModalOverlay = document.getElementById("product-modal-overlay");
    const closeProdModalBtn = document.getElementById("close-product-modal");
    
    let selectedItem = null;
    let currentQty = 1;
    let selectedSize = "regular";
    let selectedExtras = [];

    window.app.openCustomizeModal = function(itemId) {
        selectedItem = menuItems.find(i => i.id === itemId);
        if (!selectedItem) return;

        currentQty = 1;
        selectedSize = "regular";
        selectedExtras = [];
        
        document.getElementById("size-options").querySelectorAll(".option-label").forEach(l => {
            l.classList.remove("active");
            if (l.querySelector("input").value === "regular") l.classList.add("active");
        });

        document.getElementById("extra-options").querySelectorAll(".checkbox-label").forEach(l => {
            l.classList.remove("active");
            l.querySelector("input").checked = false;
        });

        const lang = window.app.currentLang;
        const itemTitle = lang === "ar" ? selectedItem.title_ar : selectedItem.title_en;
        const itemDesc = lang === "ar" ? selectedItem.desc_ar : selectedItem.desc_en;

        document.getElementById("modal-product-img").src = selectedItem.image;
        document.getElementById("modal-product-title").textContent = itemTitle;
        document.getElementById("modal-product-desc").textContent = itemDesc;
        document.getElementById("modal-qty-display").textContent = currentQty;
        
        this.updateModalPrice();

        prodModal.classList.add("active");
        prodModalOverlay.classList.add("active");
        document.body.classList.add("modal-open");
    };

    window.app.closeCustomizeModal = function() {
        prodModal.classList.remove("active");
        prodModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    };

    window.app.updateModalPrice = function() {
        if (!selectedItem) return;
        
        let price = selectedItem.price;
        if (selectedSize === "large") {
            price += 15.00;
        }

        selectedExtras.forEach(e => {
            price += e.price;
        });

        const formatted = window.cart ? window.cart.formatPrice(price * currentQty) : `${(price * currentQty).toFixed(2)} ر.س`;
        document.getElementById("modal-product-price").textContent = formatted;
    };

    if (closeProdModalBtn) closeProdModalBtn.addEventListener("click", () => window.app.closeCustomizeModal());
    if (prodModalOverlay) prodModalOverlay.addEventListener("click", () => window.app.closeCustomizeModal());

    // Size Selection Change
    const sizeRadios = document.querySelectorAll('input[name="product-size"]');
    sizeRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            selectedSize = e.target.value;
            document.getElementById("size-options").querySelectorAll(".option-label").forEach(l => {
                l.classList.remove("active");
            });
            e.target.closest(".option-label").classList.add("active");
            window.app.updateModalPrice();
        });
    });

    // Extras checkbox selections (Bilingual mapping)
    const extrasCheckboxes = document.querySelectorAll('input[name="product-extra"]');
    extrasCheckboxes.forEach(cb => {
        cb.addEventListener("change", (e) => {
            const labelEl = e.target.closest(".checkbox-label");
            if (e.target.checked) {
                labelEl.classList.add("active");
                
                let price = 0;
                let labelAr = "";
                let labelEn = "";

                if (e.target.value === "extra-syrup") {
                    price = 0.00;
                    labelAr = "قطر إضافي (شيرة)";
                    labelEn = "Extra Sweet Syrup";
                } else if (e.target.value === "extra-pistachio") {
                    price = 5.00;
                    labelAr = "فستق حلبي إضافي";
                    labelEn = "Extra Pistachio";
                } else if (e.target.value === "extra-cream") {
                    price = 8.00;
                    labelAr = "قشطة عربية إضافية";
                    labelEn = "Extra Arabian Cream";
                }
                
                selectedExtras.push({
                    value: e.target.value,
                    label_ar: labelAr,
                    label_en: labelEn,
                    price: price
                });
            } else {
                labelEl.classList.remove("active");
                selectedExtras = selectedExtras.filter(extra => extra.value !== e.target.value);
            }
            window.app.updateModalPrice();
        });
    });

    // Modal Qty bindings
    const modalQtyMinus = document.getElementById("modal-qty-minus");
    const modalQtyPlus = document.getElementById("modal-qty-plus");
    const modalQtyDisplay = document.getElementById("modal-qty-display");

    if (modalQtyMinus) {
        modalQtyMinus.addEventListener("click", () => {
            if (currentQty > 1) {
                currentQty--;
                modalQtyDisplay.textContent = currentQty;
                window.app.updateModalPrice();
            }
        });
    }

    if (modalQtyPlus) {
        modalQtyPlus.addEventListener("click", () => {
            currentQty++;
            modalQtyDisplay.textContent = currentQty;
            window.app.updateModalPrice();
        });
    }

    // Modal Add Cart
    const addCartBtn = document.getElementById("btn-modal-add-to-cart");
    if (addCartBtn) {
        addCartBtn.addEventListener("click", () => {
            if (!selectedItem) return;

            let extraCost = 0;
            if (selectedSize === "large") extraCost += 15.00;
            selectedExtras.forEach(e => extraCost += e.price);

            const sizeLabelAr = selectedSize === "large" ? "عائلي (4-5 أشخاص)" : "وسط (شخصين)";
            const sizeLabelEn = selectedSize === "large" ? "Family (4-5 Persons)" : "Regular (2 Persons)";

            const itemData = {
                id: selectedItem.id,
                title_ar: selectedItem.title_ar,
                title_en: selectedItem.title_en,
                size: selectedSize,
                sizeLabel_ar: sizeLabelAr,
                sizeLabel_en: sizeLabelEn,
                extras: selectedExtras,
                extrasPrice: extraCost,
                basePrice: selectedItem.price,
                totalPrice: selectedItem.price + extraCost,
                quantity: currentQty,
                image: selectedItem.image
            };

            window.cart.addToCart(itemData);
            window.app.closeCustomizeModal();
        });
    }

    // 9. Checkout & Delivery logic
    const checkoutModal = document.getElementById("checkout-modal");
    const checkoutModalOverlay = document.getElementById("checkout-modal-overlay");
    const closeCheckoutBtn = document.getElementById("close-checkout-modal");
    const goCheckoutBtn = document.getElementById("btn-go-to-checkout");
    const deliveryMethodRadios = document.querySelectorAll('input[name="delivery-method"]');
    const quickOrderBtn = document.getElementById("btn-quick-order");

    function openCheckout() {
        closeCart();
        window.cart.renderCheckoutSummary();
        checkoutModal.classList.add("active");
        checkoutModalOverlay.classList.add("active");
        document.body.classList.add("modal-open");
    }

    function closeCheckout() {
        checkoutModal.classList.remove("active");
        checkoutModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }

    if (goCheckoutBtn) goCheckoutBtn.addEventListener("click", openCheckout);
    if (quickOrderBtn) quickOrderBtn.addEventListener("click", () => {
        if (window.cart.items.length === 0) {
            openCart();
        } else {
            openCheckout();
        }
    });
    if (closeCheckoutBtn) closeCheckoutBtn.addEventListener("click", closeCheckout);
    if (checkoutModalOverlay) checkoutModalOverlay.addEventListener("click", closeCheckout);

    deliveryMethodRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            const method = e.target.value;
            document.querySelectorAll(".delivery-tab-label").forEach(l => {
                l.classList.remove("active");
            });
            e.target.closest(".delivery-tab-label").classList.add("active");
            window.cart.setDeliveryMethod(method);
        });
    });

    const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            document.querySelectorAll(".payment-option-card").forEach(l => {
                l.classList.remove("active");
            });
            e.target.closest(".payment-option-card").classList.add("active");
        });
    });

    // 10. Order Submission & Live tracking simulation
    const checkoutForm = document.getElementById("checkout-form");
    const trackingModal = document.getElementById("tracking-modal");
    const trackingModalOverlay = document.getElementById("tracking-modal-overlay");
    const closeTrackingBtn = document.getElementById("close-tracking-modal");
    const closeTrackingBtn2 = document.getElementById("btn-close-tracking");
    const activeTrackingLink = document.getElementById("mobile-tracking-trigger");

    let trackingInterval = null;

    function openTracking(orderId) {
        document.getElementById("tracking-order-id").textContent = orderId;
        
        if (activeTrackingLink) {
            activeTrackingLink.style.display = "flex";
            activeTrackingLink.addEventListener("click", (e) => {
                e.preventDefault();
                trackingModal.classList.add("active");
                trackingModalOverlay.classList.add("active");
                document.body.classList.add("modal-open");
            });
        }

        trackingModal.classList.add("active");
        trackingModalOverlay.classList.add("active");
        document.body.classList.add("modal-open");
        
        startSimulatedTracking();
    }

    function closeTracking() {
        trackingModal.classList.remove("active");
        trackingModalOverlay.classList.remove("active");
        document.body.classList.remove("modal-open");
    }

    if (closeTrackingBtn) closeTrackingBtn.addEventListener("click", closeTracking);
    if (closeTrackingBtn2) closeTrackingBtn2.addEventListener("click", closeTracking);
    if (trackingModalOverlay) trackingModalOverlay.addEventListener("click", closeTracking);

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const customerName = document.getElementById("customer-name").value;
            const customerPhone = document.getElementById("customer-phone").value;
            const lang = window.app.currentLang;
            
            if (!customerName || !customerPhone) {
                alert(window.I18N_DICT[lang].required_fields_alert);
                return;
            }

            const orderNum = `#KNF-${Math.floor(10000 + Math.random() * 90000)}`;
            const alertText = lang === "ar" 
                ? `شكراً لك يا ${customerName}! تم إرسال طلبك بنجاح. رقم الطلب: ${orderNum}`
                : `Thank you ${customerName}! Your order has been placed successfully. Order ID: ${orderNum}`;
            
            alert(alertText);
            
            window.cart.clearCart();
            closeCheckout();
            
            openTracking(orderNum);
        });
    }

    function startSimulatedTracking() {
        if (trackingInterval) clearInterval(trackingInterval);
        
        const steps = document.querySelectorAll(".timeline-step");
        const statusBadge = document.getElementById("order-status-badge");
        const bikeIcon = document.querySelector(".tracking-avatar-driver");
        const lang = window.app.currentLang;
        
        steps.forEach(s => {
            s.classList.remove("completed", "active");
        });
        
        steps[0].classList.add("completed");
        steps[1].classList.add("active");
        
        statusBadge.textContent = window.I18N_DICT[lang].status_preparing;
        statusBadge.className = "tracking-badge status-badge-preparing";
        
        const now = new Date();
        const ampm = now.getHours() >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
        const hours12 = now.getHours() % 12 || 12;
        const timeFormatted = `${hours12}:${String(now.getMinutes()).padStart(2, '0')} ${ampm}`;

        document.getElementById("time-step-1").textContent = timeFormatted;
        document.getElementById("time-step-2").textContent = lang === "ar" ? "جاري تحضير الكنافة..." : "Baking in progress...";
        document.getElementById("time-step-3").textContent = lang === "ar" ? "بانتظار انتهاء الخبز..." : "Waiting for oven...";
        document.getElementById("time-step-4").textContent = lang === "ar" ? "بانتظار التوصيل..." : "Waiting for delivery...";
        
        if (bikeIcon) {
            bikeIcon.style.left = "50px";
            bikeIcon.style.top = "150px";
        }

        let currentSimStep = 2;
        
        trackingInterval = setInterval(() => {
            const stepTime = new Date();
            const stepAmpm = stepTime.getHours() >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
            const stepHours12 = stepTime.getHours() % 12 || 12;
            const stepTimeFormatted = `${stepHours12}:${String(stepTime.getMinutes()).padStart(2, '0')} ${stepAmpm}`;
            
            if (currentSimStep === 2) {
                steps[1].classList.remove("active");
                steps[1].classList.add("completed");
                steps[2].classList.add("active");
                
                document.getElementById("time-step-2").textContent = stepTimeFormatted;
                document.getElementById("time-step-3").textContent = lang === "ar" ? "المندوب في طريقه إليك..." : "Courier is on the way...";
                
                statusBadge.textContent = window.I18N_DICT[lang].status_transit;
                statusBadge.className = "tracking-badge status-badge-transit";
                
                if (bikeIcon) {
                    bikeIcon.style.left = "200px";
                    bikeIcon.style.top = "90px";
                }
                
                currentSimStep = 3;
            } else if (currentSimStep === 3) {
                steps[2].classList.remove("active");
                steps[2].classList.add("completed");
                steps[3].classList.add("active");
                
                document.getElementById("time-step-3").textContent = stepTimeFormatted;
                document.getElementById("time-step-4").textContent = lang === "ar" ? "تم استلام الطلب بالسلامة" : "Delivered successfully";
                
                statusBadge.textContent = window.I18N_DICT[lang].status_delivered;
                statusBadge.className = "tracking-badge status-badge-delivered";
                
                if (bikeIcon) {
                    bikeIcon.style.left = "340px";
                    bikeIcon.style.top = "50px";
                }
                
                currentSimStep = 4;
            } else if (currentSimStep === 4) {
                steps[3].classList.remove("active");
                steps[3].classList.add("completed");
                document.getElementById("time-step-4").textContent = stepTimeFormatted;
                
                clearInterval(trackingInterval);
            }
        }, 7000);
    }



    // Run translation initially to set the language state
    translatePage();

});
