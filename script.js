
const products = [
    { id: 1, name: "ACC Tân Thủ", price: 79000 },
    { id: 2, name: "ACC Leopard", price: 159000 },
    { id: 3, name: "ACC Dragon", price: 259000 },
    { id: 4, name: "ACC Max Kitsune", price: 399000 }
];

let cart = [];

const $ = (selector) => document.querySelector(selector);

const formatMoney = (number) =>
    number.toLocaleString("vi-VN") + "đ";

// MOBILE NAVIGATION

const menuBtn = $("#menuBtn");
const nav = $("#nav");

menuBtn.addEventListener("click", () => {
    nav.classList.toggle("open");
    menuBtn.textContent = nav.classList.contains("open") ? "✕" : "☰";
});

document.querySelectorAll(".nav a").forEach(link => {
    link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.textContent = "☰";

        document.querySelectorAll(".nav a").forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

// HEADER SCROLL

window.addEventListener("scroll", () => {
    $("#header").classList.toggle("scrolled", window.scrollY > 40);
});

// SCROLL REVEAL

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

function observeReveal() {
    document.querySelectorAll(".reveal:not(.visible)")
        .forEach(element => observer.observe(element));
}

observeReveal();

// TOAST

let toastTimer;

function showToast(message) {
    const toast = $("#toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ADD TO CART

document.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {
        const id = Number(button.dataset.id);
        const product = products.find(item => item.id === id);

        if (!product) return;

        cart.push(product);
        updateCart();

        showToast("✓ Đã thêm " + product.name + " vào giỏ hàng!");
    });
});

// CART UPDATE

function updateCart() {
    $("#cartCount").textContent = cart.length;

    $("#cartItems").innerHTML = "";

    if (cart.length === 0) {
        $("#cartItems").innerHTML =
            '<p class="empty-message" style="display:block">Giỏ hàng đang trống.</p>';
    }

    cart.forEach((item, index) => {
        const element = document.createElement("div");
        element.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = item.name;

        const price = document.createElement("strong");
        price.textContent = formatMoney(item.price);

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.textContent = "✕";
        remove.addEventListener("click", () => {
            cart.splice(index, 1);
            updateCart();
        });

        element.append(name, price, remove);
        $("#cartItems").appendChild(element);
    });

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    $("#cartTotal").textContent = formatMoney(total);
}

// MODAL

function openModal(id) {
    $(id).classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeModal(id) {
    $(id).classList.remove("show");

    if (!document.querySelector(".modal-overlay.show")) {
        document.body.style.overflow = "";
    }
}

$("#cartBtn").addEventListener("click", () => {
    updateCart();
    openModal("#cartModal");
});

$("#closeCart").addEventListener("click", () => {
    closeModal("#cartModal");
});

$("#closeOrder").addEventListener("click", () => {
    closeModal("#orderModal");
});

document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal("#" + modal.id);
        }
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.show").forEach(modal => {
            closeModal("#" + modal.id);
        });
    }
});

// CHECKOUT

$("#checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Giỏ hàng đang trống!");
        return;
    }

    closeModal("#cartModal");
    openModal("#orderModal");
});

// ORDER FORM - DEMO

$("#orderForm").addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) {
        closeModal("#orderModal");
        showToast("Vui lòng chọn ACC trước!");
        return;
    }

    const name = $("#customerName").value.trim();
    const phone = $("#customerPhone").value.trim();
    const note = $("#customerNote").value.trim();

    if (!name || !phone) {
        showToast("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    const order = {
        customer: name,
        phone: phone,
        note: note,
        products: cart.map(item => item.name),
        total: total,
        createdAt: new Date().toISOString()
    };

    // Demo: lưu đơn trên trình duyệt hiện tại
    const orders = JSON.parse(localStorage.getItem("bloxOrders") || "[]");

    orders.push(order);

    localStorage.setItem("bloxOrders", JSON.stringify(orders));

    closeModal("#orderModal");

    showToast("✓ Đã tạo đơn demo thành công!");

    cart = [];
    updateCart();

    $("#orderForm").reset();
});

// SEARCH AND FILTER

const searchInput = $("#searchInput");
const priceFilter = $("#priceFilter");

function filterProducts() {
    const keyword = searchInput.value.toLowerCase().trim();
    const filter = priceFilter.value;

    let visibleCount = 0;

    document.querySelectorAll(".product-card").forEach(card => {
        const name = card.dataset.name.toLowerCase();
        const price = Number(card.dataset.price);

        const matchName = name.includes(keyword);

        let matchPrice = true;

        if (filter === "low") {
            matchPrice = price < 100000;
        }

        if (filter === "mid") {
            matchPrice = price >= 100000 && price <= 300000;
        }

        if (filter === "high") {
            matchPrice = price > 300000;
        }

        const visible = matchName && matchPrice;

        card.style.display = visible ? "" : "none";

        if (visible) visibleCount++;
    });

    $("#emptyMessage").style.display =
        visibleCount === 0 ? "block" : "none";
}

searchInput.addEventListener("input", filterProducts);
priceFilter.addEventListener("change", filterProducts);

// INITIALIZE

updateCart();
observeReveal();

console.log("⚔ BLOX STORE INITIALIZED");
