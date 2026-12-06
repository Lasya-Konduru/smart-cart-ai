// ===============================
// SMART CART AI - MAIN JAVASCRIPT
// ===============================


// ===============================
// GET ELEMENTS
// ===============================

const searchInput = document.getElementById("search-input");
const productGrid = document.getElementById("product-grid");
const categoryButtons = document.querySelectorAll(".category-btn");
const cartCount = document.getElementById("cart-count");


// ===============================
// CART
// ===============================

let cart = JSON.parse(localStorage.getItem("smartCart")) || [];


// ===============================
// UPDATE CART COUNT
// ===============================

function updateCartCount() {

    if (!cartCount) return;

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalQuantity;
}


// ===============================
// ADD PRODUCT TO CART
// ===============================

function addToCart(productName, productPrice) {

    const numericPrice = Number(
        productPrice.toString().replace(/[₹,]/g, "")
    );

    const existingProduct = cart.find(
        item => item.name === productName
    );

    if (existingProduct) {

        existingProduct.quantity += 1;

    } else {

        cart.push({
            name: productName,
            price: numericPrice,
            quantity: 1
        });
    }

    localStorage.setItem(
        "smartCart",
        JSON.stringify(cart)
    );

    updateCartCount();
    displayCart();

    alert(productName + " added to your cart!");

    showSmartUpsell(productName);
}


// ===============================
// PRODUCT BUTTONS
// ===============================

const addButtons = document.querySelectorAll(".add-btn");

addButtons.forEach(button => {

    button.addEventListener("click", function () {

        const productCard =
            button.closest(".product-card");

        if (!productCard) return;

        const productName =
            productCard.querySelector("h3").textContent;

        const productPrice =
            productCard.querySelector("strong").textContent;

        addToCart(productName, productPrice);

    });

});


// ===============================
// CATEGORY FILTER
// ===============================

categoryButtons.forEach(button => {

    button.addEventListener("click", function () {

        categoryButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        const selectedCategory =
            button.dataset.category;

        const products =
            document.querySelectorAll(".product-card");

        products.forEach(product => {

            const productCategory =
                product.dataset.category;

            if (
                selectedCategory === "All" ||
                productCategory === selectedCategory
            ) {

                product.style.display = "block";

            } else {

                product.style.display = "none";

            }

        });

    });

});


// ===============================
// SEARCH PRODUCTS
// ===============================

if (searchInput) {

    searchInput.addEventListener("input", function () {

        const searchTerm =
            searchInput.value.toLowerCase().trim();

        const products =
            document.querySelectorAll(".product-card");

        products.forEach(product => {

            const productName =
                product.querySelector("h3")
                    .textContent
                    .toLowerCase();

            const productCategory =
                product.querySelector(".product-category")
                    .textContent
                    .toLowerCase();

            if (
                productName.includes(searchTerm) ||
                productCategory.includes(searchTerm)
            ) {

                product.style.display = "block";

            } else {

                product.style.display = "none";

            }

        });

    });

}


// ===============================
// CART PANEL
// ===============================

const cartButton =
    document.getElementById("cart-button");

const cartOverlay =
    document.getElementById("cart-overlay");

const closeCart =
    document.getElementById("close-cart");

const cartItems =
    document.getElementById("cart-items");

const cartTotal =
    document.getElementById("cart-total");


// ===============================
// OPEN CART
// ===============================

if (cartButton) {

    cartButton.addEventListener("click", function () {

        if (cartOverlay) {

            cartOverlay.classList.add("show");

            displayCart();

        }

    });

}


// ===============================
// CLOSE CART
// ===============================

if (closeCart) {

    closeCart.addEventListener("click", function () {

        if (cartOverlay) {
            cartOverlay.classList.remove("show");
        }

    });

}


// ===============================
// CLOSE CART OUTSIDE PANEL
// ===============================

if (cartOverlay) {

    cartOverlay.addEventListener("click", function (event) {

        if (event.target === cartOverlay) {

            cartOverlay.classList.remove("show");

        }

    });

}


// ===============================
// DISPLAY CART
// ===============================

function displayCart() {

    if (!cartItems || !cartTotal) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty 🛒</h3>
                <p>Add some products to get started!</p>
            </div>
        `;

        cartTotal.textContent = "₹0";
        updateBudgetTracker(0);

        return;
    }

    let total = 0;

    cart.forEach((item, index) => {

        const itemTotal =
            item.price * item.quantity;

        total += itemTotal;

        cartItems.innerHTML += `
            <div class="cart-item">

                <div>
                    <h3>${item.name}</h3>

                    <p>
                        ₹${item.price.toLocaleString("en-IN")}
                        × ${item.quantity}
                    </p>

                    <div class="quantity-controls">

                        <button
                            onclick="changeQuantity(${index}, -1)">
                            −
                        </button>

                        <span>
                            ${item.quantity}
                        </span>

                        <button
                            onclick="changeQuantity(${index}, 1)">
                            +
                        </button>

                    </div>
                </div>

                <div>

                    <strong>
                        ₹${itemTotal.toLocaleString("en-IN")}
                    </strong>

                    <br>

                    <button
                        class="remove-btn"
                        onclick="removeFromCart(${index})">
                        Remove
                    </button>

                </div>

            </div>
        `;

    });

    cartTotal.textContent =
        "₹" + total.toLocaleString("en-IN");
        updateBudgetTracker(total);
}


// ===============================
// CHANGE QUANTITY
// ===============================

function changeQuantity(index, change) {

    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {

        cart.splice(index, 1);

    }

    localStorage.setItem(
        "smartCart",
        JSON.stringify(cart)
    );

    updateCartCount();
    displayCart();
}


// ===============================
// REMOVE PRODUCT
// ===============================

function removeFromCart(index) {

    if (!cart[index]) return;

    cart.splice(index, 1);

    localStorage.setItem(
        "smartCart",
        JSON.stringify(cart)
    );

    updateCartCount();
    displayCart();
}


// ===============================
// CHECKOUT PAGE
// ===============================

function displayCheckout() {

    const checkoutItems =
        document.getElementById("checkout-items");

    const checkoutTotal =
        document.getElementById("checkout-total");

    if (!checkoutItems || !checkoutTotal) {
        return;
    }

    checkoutItems.innerHTML = "";

    if (cart.length === 0) {

        checkoutItems.innerHTML = `
            <div class="empty-cart">

                <h3>Your cart is empty 🛒</h3>

                <p>
                    Add products before checking out.
                </p>

            </div>
        `;

        checkoutTotal.textContent = "₹0";

        return;
    }

    let total = 0;

    cart.forEach(item => {

        const itemTotal =
            item.price * item.quantity;

        total += itemTotal;

        checkoutItems.innerHTML += `
            <div class="checkout-item">

                <div>

                    <h3>${item.name}</h3>

                    <p>
                        ₹${item.price.toLocaleString("en-IN")}
                        × ${item.quantity}
                    </p>

                </div>

                <strong>
                    ₹${itemTotal.toLocaleString("en-IN")}
                </strong>

            </div>
        `;

    });

    checkoutTotal.textContent =
        "₹" + total.toLocaleString("en-IN");
}

displayCheckout();


// ================================
// PLACE ORDER
// ================================

const placeOrderButton =
    document.getElementById("place-order-btn");

const checkoutForm =
    document.getElementById("checkout-form");

 if (checkoutForm && placeOrderButton) {
    checkoutForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty 🛒");
            return;
        }

        const formData = new FormData(checkoutForm);

        try {
            // Send WHAT is in the cart; the server works out the price.
            const response = await fetch("/create-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        name: item.name,
                        quantity: item.quantity
                    }))
                })
            });

            const order = await response.json();

            if (!response.ok) {
                throw new Error(order.error || "Could not create order");
            }

            const options = {
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Smart Cart AI",
                description: "Smart Cart AI Test Payment",
                order_id: order.id,

                handler: async function(paymentResponse) {
                    try {
                        const verifyResponse = await fetch("/verify-payment", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                razorpay_order_id: paymentResponse.razorpay_order_id,
                                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                                razorpay_signature: paymentResponse.razorpay_signature
                            })
                        });

                        const result = await verifyResponse.json();

                        if (!verifyResponse.ok || !result.verified) {
                            throw new Error("Verification failed");
                        }

                        addAuditLog(
                            "Payment Verified",
                            "Razorpay signature verified for payment " +
                            paymentResponse.razorpay_payment_id
                        );

                        alert("🎉 Payment verified. Thank you for your order!");

                        localStorage.removeItem("smartCart");
                        cart = [];
                        updateCartCount();

                        window.location.href = "index.html";

                    } catch (verifyError) {
                        console.error(verifyError);

                        addAuditLog(
                            "Verification Failed",
                            "Payment could not be verified. Cart was kept."
                        );

                        alert("⚠️ We could not verify your payment. Your cart was not cleared.");
                    }
                },

                prefill: {
    name: formData.get("name") || "",
    email: formData.get("email") || "",
    contact: formData.get("contact") || ""
},

                theme: { color: "#111827" }
            };

            const razorpay = new Razorpay(options);

            razorpay.on("payment.failed", function() {
                addAuditLog(
                    "Payment Failed",
                    "Razorpay payment failed. Customer can try again."
                );

                alert("❌ Payment failed. Please try again.");
            });

            razorpay.open();

        } catch (error) {
            console.error(error);
            alert("❌ Unable to start payment. Please try again.");
        }
    });
}


// ================================
// AI RECOMMENDATIONS
// ================================

function getRecommendations() {

    const categoryElement =
        document.getElementById(
            "recommendation-category"
        );

    const budgetElement =
        document.getElementById(
            "recommendation-budget"
        );

    const resultBox =
        document.getElementById(
            "recommendation-list"
        );

    if (
        !categoryElement ||
        !budgetElement ||
        !resultBox
    ) {
        return;
    }

    const category =
        categoryElement.value;

    const budget =
        Number(budgetElement.value);


    // Validate input

    if (
        !category ||
        !budget ||
        budget <= 0
    ) {

        resultBox.innerHTML = `
            <div class="empty-recommendations">

                <div class="robot-icon">
                    ⚠️
                </div>

                <p>
                    Please select a category
                    and enter a valid budget.
                </p>

            </div>
        `;

        return;
    }


    // ================================
    // PRODUCT DATABASE
    // ================================

    const products = [

        {
            name: "Wireless Headphones",
            category: "electronics",
            price: 1499,
            rating: 4.6,
            icon: "🎧"
        },

        {
            name: "Bluetooth Speaker",
            category: "electronics",
            price: 1799,
            rating: 4.6,
            icon: "🔊"
        },

        {
            name: "Mechanical Keyboard",
            category: "computers",
            price: 2299,
            rating: 4.7,
            icon: "⌨️"
        },

        {
            name: "Smartphone",
            category: "mobiles",
            price: 14999,
            rating: 4.5,
            icon: "📱"
        },

        {
            name: "Wireless Mouse",
            category: "accessories",
            price: 799,
            rating: 4.4,
            icon: "🖱️"
        },

        {
            name: "Smart LED Lamp",
            category: "home",
            price: 1199,
            rating: 4.3,
            icon: "💡"
        }

    ];


    // ================================
    // FILTER PRODUCTS
    // ================================

    const matchingProducts =
        products.filter(product =>

            product.category === category &&
            product.price <= budget

        );


    // No matches

    if (matchingProducts.length === 0) {

        resultBox.innerHTML = `
            <div class="empty-recommendations">

                <div class="robot-icon">
                    🤖
                </div>

                <p>
                    We couldn't find a product
                    matching your category
                    and budget.
                </p>

                <small>
                    Try increasing your budget.
                </small>

            </div>
        `;

        return;
    }


    // ================================
    // AI MATCH SCORE
    // ================================

    const recommendations =
        matchingProducts.map(product => {

                        // Rating matters most; unspent budget is a smaller bonus.
            const ratingScore =
                (product.rating / 5) * 100;

            const savingsScore =
                (1 - product.price / budget) * 100;

            const matchScore =
                Math.round(
                    (ratingScore * 0.7) +
                    (savingsScore * 0.3)
                );


            let reason;


            if (
                product.rating >= 4.6 &&
                product.price <= budget * 0.8
            ) {

                reason =
                    "Excellent rating and comfortably within your budget.";

            } else if (
                product.rating >= 4.5
            ) {

                reason =
                    "Highly rated and fits your selected budget.";

            } else {

                reason =
                    "Good value option within your budget.";

            }


            return {
                ...product,
                matchScore,
                reason
            };

        });


    // ================================
    // SORT BY MATCH SCORE
    // ================================

    recommendations.sort(
        (a, b) =>
            b.matchScore - a.matchScore
    );


    // ================================
    // DISPLAY RESULTS
    // ================================

    resultBox.innerHTML =
        recommendations.map(product => `

            <div class="recommendation-card">

                <div class="recommendation-icon">
                    ${product.icon}
                </div>

                <div class="recommendation-info">

                    <h3>
                        ${product.name}
                    </h3>

                    <p>
                        ⭐ ${product.rating}
                    </p>

                    <strong>
                        ₹${product.price.toLocaleString("en-IN")}
                    </strong>

                    <p class="recommendation-reason">
                        🤖 ${product.reason}
                    </p>

                    <span class="match-score">
                        ${product.matchScore}% Match
                    </span>

                </div>

                <button
                    onclick="addToCart(
                        '${product.name}',
                        '₹${product.price.toLocaleString("en-IN")}'
                    )">
                    + Add
                </button>

            </div>

        `).join("");
}

// ===============================
// SMART CART AI - UPSELL ENGINE
// ===============================

function showSmartUpsell(productName) {

    const upsellMap = {

        "Wireless Headphones": {
            product: "Wireless Mouse",
            price: 799,
            icon: "🖱️",
            reason: "A useful companion for your electronics setup."
        },

        "Wireless Mouse": {
            product: "Mechanical Keyboard",
            price: 2299,
            icon: "⌨️",
            reason: "Complete your setup with a comfortable keyboard."
        },

        "Mechanical Keyboard": {
            product: "Wireless Mouse",
            price: 799,
            icon: "🖱️",
            reason: "A mouse pairs naturally with your new keyboard."
        },

        "Bluetooth Speaker": {
            product: "Wireless Headphones",
            price: 1499,
            icon: "🎧",
            reason: "Enjoy a more personal audio experience alongside your speaker."
        },

        "Smartphone": {
            product: "Wireless Headphones",
            price: 1499,
            icon: "🎧",
            reason: "Wireless headphones are a natural companion for your smartphone."
        },

        "Smart LED Lamp": {
            product: "Wireless Headphones",
            price: 1499,
            icon: "🎧",
            reason: "Add another smart lifestyle product to your setup."
        }

    };

    const suggestion = upsellMap[productName];

if (!suggestion) return;

addAuditLog(
    "AI Recommendation",
    "Recommended " +
    suggestion.product +
    " because it complements " +
    productName
);

    const oldBox = document.getElementById("smart-upsell-box");

    if (oldBox) {
        oldBox.remove();
    }

    const upsellBox = document.createElement("div");

    upsellBox.id = "smart-upsell-box";

    upsellBox.innerHTML = `

        <div class="smart-upsell-content">

            <div class="smart-upsell-icon">
                🤖
            </div>

            <h2>
                Smart Cart AI Suggestion
            </h2>

            <p>
                You added <strong>${productName}</strong>.
            </p>

            <p>
                Based on your current purchase,
                we recommend:
            </p>

            <div class="upsell-product">

                <span class="upsell-product-icon">
                    ${suggestion.icon}
                </span>

                <div>
                    <strong>
                        ${suggestion.product}
                    </strong>

                    <p>
                        ₹${suggestion.price.toLocaleString("en-IN")}
                    </p>
                </div>

            </div>

            <p class="upsell-reason">
                💡 ${suggestion.reason}
            </p>

            <div class="upsell-actions">

                <button
                    id="upsell-add-btn">
                    Add to Cart
                </button>

                <button
                    id="upsell-dismiss-btn">
                    Maybe Later
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(upsellBox);


    // Customer approves recommendation

    document
        .getElementById("upsell-add-btn")
        .addEventListener("click", function () {

            addUpsellProduct(
                suggestion.product,
                suggestion.price
            );
            addAuditLog(
    "Customer Approved",
    suggestion.product + " added to cart"
);

            upsellBox.remove();

        });


    // Customer rejects recommendation

    document
        .getElementById("upsell-dismiss-btn")
        .addEventListener("click", function () {

            upsellBox.remove();

        });
}


// ===============================
// ADD AI SUGGESTED PRODUCT
// ===============================

function addUpsellProduct(productName, productPrice) {

    const existingProduct = cart.find(
        item => item.name === productName
    );

    if (existingProduct) {

        existingProduct.quantity += 1;

    } else {

        cart.push({
            name: productName,
            price: productPrice,
            quantity: 1
        });
    }

    localStorage.setItem(
        "smartCart",
        JSON.stringify(cart)
    );

    updateCartCount();
    displayCart();

    alert(
        "🤖 Smart Cart AI added " +
        productName +
        " to your cart!"
    );
}
// ===============================
// SMART CART AI - AUDIT TRAIL
// ===============================

function addAuditLog(action, details) {

    const logs =
        JSON.parse(localStorage.getItem("smartCartAudit")) || [];

    logs.push({
        time: new Date().toLocaleTimeString(),
        action: action,
        details: details
    });

    localStorage.setItem(
        "smartCartAudit",
        JSON.stringify(logs)
    );
}
// ===============================
// INITIALIZE CART
// ===============================
function showAuditTrail() {

    const logs =
        JSON.parse(localStorage.getItem("smartCartAudit")) || [];

    let auditHTML = `
        <div id="audit-overlay">
            <div id="audit-panel">
                <div class="audit-header">
                    <h2>🤖 AI Audit Trail</h2>
                    <button onclick="closeAuditTrail()">✕</button>
                </div>
    `;

    if (logs.length === 0) {

        auditHTML += `
            <p class="audit-empty">
                No AI activity recorded yet.
            </p>
        `;

    } else {

        logs.forEach(log => {

            auditHTML += `
                <div class="audit-entry">
                    <div class="audit-time">${log.time}</div>
                    <strong>${log.action}</strong>
                    <p>${log.details}</p>
                </div>
            `;

        });
    }

    auditHTML += `
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", auditHTML);
}


function closeAuditTrail() {

    const overlay = document.getElementById("audit-overlay");

    if (overlay) {
        overlay.remove();
    }
}
updateCartCount();


// ===============================
// BUDGET TRACKER (CART)
// ===============================

function updateBudgetTracker(total) {

    const footer = document.querySelector(".cart-footer");

    if (!footer) return;

    let tracker = document.getElementById("budget-tracker");

    if (!tracker) {
        tracker = document.createElement("div");
        tracker.id = "budget-tracker";
        footer.parentNode.insertBefore(tracker, footer);
    }

    const budget = Number(localStorage.getItem("smartCartBudget")) || 0;

    let percent = 0;
    let state = "ok";
    let status = "";

    if (budget > 0) {

        percent = Math.min(Math.round((total / budget) * 100), 100);

        const left = budget - total;

        if (left < 0) {
            state = "over";
            status = "⚠️ Over budget by ₹" + Math.abs(left).toLocaleString("en-IN");
        } else if (percent >= 80) {
            state = "warn";
            status = "Almost there: ₹" + left.toLocaleString("en-IN") + " left";
        } else {
            status = "₹" + left.toLocaleString("en-IN") + " left of your budget";
        }
    }

    tracker.innerHTML = `
        <label for="budget-input">💰 Your budget (₹)</label>

        <input
            id="budget-input"
            type="number"
            min="0"
            placeholder="e.g. 5000"
            value="${budget || ""}"
        >

        ${budget > 0 ? `
            <div class="budget-bar">
                <div class="budget-fill ${state}" style="width:${percent}%"></div>
            </div>
            <p class="budget-status ${state}">${status}</p>
        ` : ""}
    `;

    document.getElementById("budget-input").addEventListener("change", function () {

        localStorage.setItem(
            "smartCartBudget",
            Math.max(0, Number(this.value) || 0)
        );

        displayCart();
    });
}