
// ==========================================
// NEXORA - MINI E-COMMERCE APPLICATION
// ==========================================

// 1. PRODUCT DATA

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 2499,
        category: "Electronics",
        icon: "🎧",
        description: "Experience music with crystal-clear sound."
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 3299,
        category: "Electronics",
        icon: "⌚",
        description: "Stay connected and track your fitness."
    },
    {
        id: 3,
        name: "Premium Backpack",
        price: 1499,
        category: "Fashion",
        icon: "🎒",
        description: "A stylish companion for everyday travel."
    },
    {
        id: 4,
        name: "Classic Sneakers",
        price: 2199,
        category: "Fashion",
        icon: "👟",
        description: "Comfort and style in every step."
    },
    {
        id: 5,
        name: "Minimal Desk Lamp",
        price: 899,
        category: "Lifestyle",
        icon: "💡",
        description: "Brighten your workspace with elegance."
    },
    {
        id: 6,
        name: "Ceramic Coffee Mug",
        price: 399,
        category: "Lifestyle",
        icon: "☕",
        description: "Make every coffee break special."
    },
    {
        id: 7,
        name: "Bluetooth Speaker",
        price: 1799,
        category: "Electronics",
        icon: "🔊",
        description: "Powerful sound in a compact design."
    },
    {
        id: 8,
        name: "Classic Sunglasses",
        price: 999,
        category: "Fashion",
        icon: "🕶️",
        description: "Complete your look with confidence."
    }
];

// 2. CART STATE

let cart = {};

try {
    const savedCart = JSON.parse(localStorage.getItem("nexoraCart") || "{}");

    if (
        savedCart &&
        typeof savedCart === "object" &&
        !Array.isArray(savedCart)
    ) {
        products.forEach(product => {
            const quantity = savedCart[product.id];

            if (Number.isSafeInteger(quantity) && quantity > 0) {
                cart[product.id] = quantity;
            }
        });
    }
} catch (error) {
    cart = {};
}

// 3. HTML ELEMENTS

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartItemsLabel = document.getElementById("cartItemsLabel");

const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("deliveryFee");
const grandTotalElement = document.getElementById("grandTotal");

const checkoutButton = document.getElementById("checkoutButton");

const checkoutModal = document.getElementById("checkoutModal");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");

// 4. FORMAT PRICE

function formatPrice(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });
}

// 5. DISPLAY PRODUCTS

function renderProducts(category = "All") {

    productGrid.innerHTML = "";

    const filteredProducts = products.filter(product => {
        return category === "All" || product.category === category;
    });

    document.getElementById("productCount").textContent =
        `${filteredProducts.length} products available`;

    filteredProducts.forEach(product => {

        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.icon;

        const info = document.createElement("div");
        info.className = "product-info";

        const categoryText = document.createElement("p");
        categoryText.className = "product-category";
        categoryText.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.className = "product-description";
        description.textContent = product.description;

        const bottom = document.createElement("div");
        bottom.className = "product-bottom";

        const price = document.createElement("span");
        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const button = document.createElement("button");
        button.className = "add-button";
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(product.id);
        });

        bottom.append(price, button);

        info.append(categoryText, name, description, bottom);

        card.append(image, info);

        productGrid.appendChild(card);
    });
}

// 6. ADD PRODUCT TO CART

function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();

    // Give visual feedback
    checkoutButton.textContent = "Proceed to Checkout →";
}

// 7. CHANGE PRODUCT QUANTITY

function changeQuantity(id, delta) {

    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// 8. REMOVE PRODUCT

function removeItem(id) {

    delete cart[id];

    saveCart();
}

// 9. CALCULATE CART TOTALS

function calculateTotals() {

    const subtotal = Object.keys(cart).reduce((sum, id) => {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return sum;

        return sum + product.price * cart[id];

    }, 0);

    // Free delivery for orders of ₹500 or more
    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    const totalQuantity = Object.values(cart).reduce(
        (sum, quantity) => sum + quantity,
        0
    );

    return {
        subtotal,
        delivery,
        total: subtotal + delivery,
        totalQuantity
    };
}

// 10. RENDER CART ITEMS

function renderCart() {

    cartItems.innerHTML = "";

    const cartIds = Object.keys(cart);

    if (cartIds.length === 0) {

        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-cart";
        emptyMessage.textContent =
            "🛍️ Your cart is waiting! Add something you love.";

        cartItems.appendChild(emptyMessage);
    }

    cartIds.forEach(id => {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const quantity = cart[id];

        const item = document.createElement("div");
        item.className = "cart-item";

        const icon = document.createElement("div");
        icon.className = "cart-item-icon";
        icon.textContent = product.icon;

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("h4");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = formatPrice(product.price * quantity);

        info.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const decrease = document.createElement("button");
        decrease.textContent = "−";
        decrease.setAttribute("aria-label", `Decrease ${product.name} quantity`);
        decrease.addEventListener("click", () => {
            changeQuantity(product.id, -1);
        });

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const increase = document.createElement("button");
        increase.textContent = "+";
        increase.setAttribute("aria-label", `Increase ${product.name} quantity`);
        increase.addEventListener("click", () => {
            changeQuantity(product.id, 1);
        });

        controls.append(decrease, quantityText, increase);

        const remove = document.createElement("button");
        remove.className = "remove-button";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", `Remove ${product.name} from cart`);
        remove.addEventListener("click", () => {
            removeItem(product.id);
        });

        item.append(icon, info, controls, remove);

        cartItems.appendChild(item);
    });

    // Update all totals
    const totals = calculateTotals();

    cartCount.textContent = totals.totalQuantity;
    cartItemsLabel.textContent =
        `${totals.totalQuantity} Items`;

    subtotalElement.textContent =
        formatPrice(totals.subtotal);

    deliveryElement.textContent =
        formatPrice(totals.delivery);

    grandTotalElement.textContent =
        formatPrice(totals.total);

    checkoutButton.disabled = totals.totalQuantity === 0;
}

// 11. SAVE CART TO LOCAL STORAGE

function saveCart() {

    localStorage.setItem("nexoraCart", JSON.stringify(cart));

    renderCart();
}

// 12. FILTER PRODUCTS

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        const category = button.dataset.category;

        renderProducts(category);
    });
});

// 13. CHECKOUT PREVIEW

function openCheckout() {

    const totals = calculateTotals();

    if (totals.totalQuantity === 0) return;

    checkoutItems.innerHTML = "";

    Object.keys(cart).forEach(id => {

        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const row = document.createElement("div");
        row.className = "checkout-item";

        const productName = document.createElement("span");
        productName.textContent =
            `${product.name} × ${cart[id]}`;

        const productPrice = document.createElement("strong");
        productPrice.textContent =
            formatPrice(product.price * cart[id]);

        row.append(productName, productPrice);

        checkoutItems.appendChild(row);
    });

    // Add delivery fee to preview
    const deliveryRow = document.createElement("div");
    deliveryRow.className = "checkout-item";

    const deliveryName = document.createElement("span");
    deliveryName.textContent = "Delivery Fee";

    const deliveryPrice = document.createElement("strong");
    deliveryPrice.textContent = formatPrice(totals.delivery);

    deliveryRow.append(deliveryName, deliveryPrice);
    checkoutItems.appendChild(deliveryRow);

    checkoutTotal.textContent = formatPrice(totals.total);

    checkoutModal.showModal();
}

// 14. MODAL BUTTONS

checkoutButton.addEventListener("click", openCheckout);

document.getElementById("closeModal").addEventListener("click", () => {
    checkoutModal.close();
});

document.getElementById("confirmDemoButton").addEventListener("click", () => {
    checkoutModal.close();
});

// Close modal when clicking outside its content
checkoutModal.addEventListener("click", event => {

    if (event.target === checkoutModal) {
        checkoutModal.close();
    }
});

// 15. CART NAVIGATION

document.getElementById("cartToggle").addEventListener("click", () => {

    document.getElementById("cartSection").scrollIntoView({
        behavior: "smooth"
    });
});

// 16. INITIALIZE APPLICATION

function initializeApp() {

    renderProducts();

    renderCart();

    console.log("NEXORA Shopping App Initialized Successfully!");
    console.log("Available Products:", products);
}

initializeApp();
