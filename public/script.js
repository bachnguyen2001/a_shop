let currentPage = 1;
const productsPerPage = 6;
let currentProduct = {};

async function fetchProducts() {
    const response = await fetch('/api/products');
    return await response.json();
}

async function fetchCategories() {
    const response = await fetch('/api/categories');
    return await response.json();
}

async function displayProducts(page, containerId, filterCategory = "all", searchQuery = "") {
    const container = document.getElementById(containerId);
    if (!container) return;

    let products = await fetchProducts();
    if (filterCategory !== "all") {
        products = products.filter(p => p.category === filterCategory);
    }
    if (searchQuery) {
        products = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    const start = (page - 1) * productsPerPage;
    const end = start + productsPerPage;
    const paginatedProducts = products.slice(start, end);

    container.innerHTML = "";
    paginatedProducts.forEach(product => {
        const productDiv = document.createElement("div");
        productDiv.className = "product";
        productDiv.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">${product.price.toLocaleString()} VNĐ</p>
                <p class="rating">★★★★☆</p>
                <button onclick="openModal('${product.name}', '${product.description}', ${product.price}, '${product.image}')">Xem chi tiết</button>
                <button onclick="addToCart('${product.name}', ${product.price}, 1)">Thêm vào giỏ</button>
            </div>
        `;
        container.appendChild(productDiv);
    });

    const pageInfo = document.getElementById("page-info");
    if (pageInfo) {
        pageInfo.textContent = page;
    }
}

async function getCart() {
    const response = await fetch('/api/cart');
    return await response.json();
}

async function addToCart(productName, price, quantity) {
    await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: productName, price, quantity })
    });
    updateCart();
}

async function removeFromCart(index) {
    await fetch('/api/cart/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ index })
    });
    updateCart();
}

async function clearCart() {
    await fetch('/api/cart/clear', { method: 'POST' });
    updateCart();
}

async function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");
    const cartCount = document.getElementById("cart-count");
    if (!cartItems || !cartTotal || !cartCount) return;

    const cart = await getCart();
    cartItems.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <span>${item.name} - ${item.price.toLocaleString()} VNĐ x ${item.quantity}</span>
            <button onclick="removeFromCart(${index})">Xóa</button>
        `;
        cartItems.appendChild(div);
        total += item.price * item.quantity;
    });

    cartTotal.textContent = total.toLocaleString();
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

async function createOrder(orderData) {
    const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    });
    return await response.json();
}

function openModal(name, description, price, image) {
    currentProduct = { name, price };
    const modal = document.getElementById("product-modal");
    if (!modal) return;
    document.getElementById("modal-title").textContent = name;
    document.getElementById("modal-description").textContent = description;
    document.getElementById("modal-price").textContent = `${price.toLocaleString()} VNĐ`;
    document.getElementById("modal-image").src = image;
    modal.style.display = "flex";
}

function closeModal() {
    const modal = document.getElementById("product-modal");
    if (modal) {
        modal.style.display = "none";
    }
}

function openCheckout() {
    const modal = document.getElementById("checkout-modal");
    if (modal) {
        modal.style.display = "flex";
    }
}

function closeCheckout() {
    const modal = document.getElementById("checkout-modal");
    if (modal) {
        modal.style.display = "none";
    }
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        displayProducts(currentPage, "products-list");
    }
}

async function nextPage() {
    const maxPage = Math.ceil((await fetchProducts()).length / productsPerPage);
    if (currentPage < maxPage) {
        currentPage++;
        displayProducts(currentPage, "products-list");
    }
}

async function populateCategoryFilter() {
    const categoryFilter = document.getElementById("category-filter");
    if (!categoryFilter) return;

    const categories = await fetchCategories();
    categoryFilter.innerHTML = '<option value="all">Tất cả danh mục</option>';
    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryFilter.appendChild(option);
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    if (document.getElementById("featured-products")) {
        await displayProducts(1, "featured-products", "all", "", 3);
    }
    if (document.getElementById("products-list")) {
        await displayProducts(1, "products-list");
        await populateCategoryFilter();

        const categoryFilter = document.getElementById("category-filter");
        const searchInput = document.getElementById("search-input");
        const sortFilter = document.getElementById("sort-filter");

        categoryFilter.addEventListener("change", async () => {
            currentPage = 1;
            await displayProducts(currentPage, "products-list", categoryFilter.value, searchInput.value);
        });

        searchInput.addEventListener("input", async () => {
            currentPage = 1;
            await displayProducts(currentPage, "products-list", categoryFilter.value, searchInput.value);
        });

        sortFilter.addEventListener("change", async () => {
            const [sortBy, order] = sortFilter.value.split("-");
            let products = await fetchProducts();
            products.sort((a, b) => order === "asc" ? a.price - b.price : b.price - a.price);
            currentPage = 1;
            await displayProducts(currentPage, "products-list", categoryFilter.value, searchInput.value);
        });
    }

    const checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const cart = await getCart();
            const orderData = {
                name: document.getElementById("name").value,
                address: document.getElementById("address").value,
                phone: document.getElementById("phone").value,
                items: cart,
                total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
            };
            await createOrder(orderData);
            alert("Đơn hàng đã được xác nhận!");
            await clearCart();
            closeCheckout();
        });
    }

    window.onclick = function(event) {
        const productModal = document.getElementById("product-modal");
        const checkoutModal = document.getElementById("checkout-modal");
        if (event.target === productModal) {
            productModal.style.display = "none";
        }
        if (event.target === checkoutModal) {
            checkoutModal.style.display = "none";
        }
    };
});