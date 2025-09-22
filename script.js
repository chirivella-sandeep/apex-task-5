document.addEventListener('DOMContentLoaded', () => {
    const products = {
        men: [
            { id: 'm1', name: 'Stylish T-shirt', price: 19.99, image: 'images/tshirt.jpg' },
            { id: 'm2', name: 'Cool Sneakers', price: 59.99, image: 'images/sneakers.jpg' },
            { id: 'm3', name: 'Jeans', price: 45.00, image: 'images/jeans.jpg' },
            { id: 'm4', name: 'Classic Watch', price: 89.99, image: 'images/watch.jpg' },
            { id: 'm5', name: 'Leather Wallet', price: 25.00, image: 'images/wallet.jpg' },
        ],
        women: [
            { id: 'w1', name: 'Summer Dress', price: 39.99, image: 'images/dress.jpg' },
            { id: 'w2', name: 'Handbag', price: 45.00, image: 'images/handbag.jpg' },
            { id: 'w3', name: 'Heels', price: 65.50, image: 'images/heels.jpg' },
            { id: 'w4', name: 'Sunglasses', price: 35.50, image: 'images/sunglasses.jpg' },
            { id: 'w5', name: 'Backpack', price: 50.00, image: 'images/backpack.jpg' },
        ],
        electronics: [
            { id: 'e1', name: 'Smartwatch', price: 120.00, image: 'images/smartwatch.jpg' },
            { id: 'e2', name: 'Wireless Headphones', price: 99.99, image: 'images/headphones.jpg' },
            { id: 'e3', name: 'Portable Speaker', price: 75.00, image: 'images/speaker.jpg' },
        ]
    };

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Elements from both pages
    const cartItemsList = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total-price');

    // Elements from the modal
    const modal = document.getElementById('checkout-modal');
    const summaryItemsList = document.getElementById('summary-items');
    const summaryTotalElement = document.getElementById('summary-total-price');
    const confirmPaymentBtn = document.getElementById('confirm-payment-btn');
    const closeBtn = document.querySelector('.close-btn');
    const paymentOptions = document.querySelector('.payment-options');

    const cardDetails = document.getElementById('card-details');
    const upiDetails = document.getElementById('upi-details');
    const netBankingDetails = document.getElementById('net-banking-details');

    function renderProducts() {
        const menProductsList = document.getElementById('men-products');
        const womenProductsList = document.getElementById('women-products');
        const electronicsProductsList = document.getElementById('electronics-products');
        const searchInput = document.getElementById('product-search');
        const searchBtn = document.getElementById('search-btn');

        menProductsList.innerHTML = '';
        womenProductsList.innerHTML = '';
        electronicsProductsList.innerHTML = '';

        products.men.forEach(product => renderProductCard(product, menProductsList));
        products.women.forEach(product => renderProductCard(product, womenProductsList));
        products.electronics.forEach(product => renderProductCard(product, electronicsProductsList));
        
        searchBtn.addEventListener('click', () => {
            const searchTerm = searchInput.value.toLowerCase();
            let allProducts = [...products.men, ...products.women, ...products.electronics];
            
            if (searchTerm.trim() === '') {
                renderProducts(); // Re-render all categories if search is empty
            } else {
                const filteredProducts = allProducts.filter(product =>
                    product.name.toLowerCase().includes(searchTerm)
                );
                // This search will now clear other categories and show only search results
                menProductsList.innerHTML = '';
                womenProductsList.innerHTML = '';
                electronicsProductsList.innerHTML = '';
                const searchResultsContainer = document.getElementById('men-products');
                filteredProducts.forEach(product => renderProductCard(product, searchResultsContainer));
            }
        });
    }

    function renderProductCard(product, container) {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        productCard.dataset.id = product.id;
        productCard.dataset.name = product.name;
        productCard.dataset.price = product.price;

        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="price">$${product.price.toFixed(2)}</p>
            <button class="add-to-cart-btn">Add to Cart</button>
        `;
        container.appendChild(productCard);
    }

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function renderCart() {
        if (!cartItemsList) return; // Check if the element exists
        cartItemsList.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            const emptyCartMsg = document.createElement('li');
            emptyCartMsg.textContent = 'Your cart is empty.';
            cartItemsList.appendChild(emptyCartMsg);
        } else {
            cart.forEach(item => {
                const li = document.createElement('li');
                li.dataset.id = item.id;
                li.innerHTML = `
                    <span>${item.name}</span>
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    <button class="remove-btn" data-id="${item.id}">&times;</button>
                `;
                cartItemsList.appendChild(li);
                totalPrice += item.price * item.quantity;
            });
        }
        cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;
    }
    
    // Event listeners
    document.body.addEventListener('click', (e) => {
        // Add to cart button listener (on index.html)
        if (e.target.classList.contains('add-to-cart-btn')) {
            const productCard = e.target.closest('.product-card');
            const productId = productCard.dataset.id;
            const productName = productCard.dataset.name;
            const productPrice = parseFloat(productCard.dataset.price);

            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: productId,
                    name: productName,
                    price: productPrice,
                    quantity: 1
                });
            }
            saveCart();
            alert(`${productName} added to cart!`);
        }
    });

    // Quantity controls and remove button listener on cart.html
    if (cartItemsList) {
        cartItemsList.addEventListener('click', (e) => {
            const productId = e.target.dataset.id;
            const item = cart.find(item => item.id === productId);

            if (item) {
                if (e.target.classList.contains('increase')) {
                    item.quantity += 1;
                } else if (e.target.classList.contains('decrease')) {
                    item.quantity -= 1;
                    if (item.quantity === 0) {
                        const itemIndex = cart.findIndex(i => i.id === productId);
                        cart.splice(itemIndex, 1);
                    }
                }
            }

            if (e.target.classList.contains('remove-btn')) {
                const itemIndex = cart.findIndex(i => i.id === productId);
                cart.splice(itemIndex, 1);
            }

            saveCart();
            renderCart();
        });
    }

    // Checkout button listener (on cart.html)
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                renderSummary();
                modal.style.display = "block";
            } else {
                alert('Your cart is empty. Please add some products to checkout.');
            }
        });
    }

    // Modal listeners (on cart.html)
    if (modal) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = "none";
        });
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = "none";
            }
        });

        // Show/hide payment details based on payment selection
        paymentOptions.addEventListener('change', (e) => {
            cardDetails.classList.add('hidden');
            upiDetails.classList.add('hidden');
            netBankingDetails.classList.add('hidden');

            if (e.target.value === 'Card') {
                cardDetails.classList.remove('hidden');
            } else if (e.target.value === 'UPI') {
                upiDetails.classList.remove('hidden');
            } else if (e.target.value === 'Net Banking') {
                netBankingDetails.classList.remove('hidden');
            }
        });

        confirmPaymentBtn.addEventListener('click', () => {
            const selectedPaymentMethod = document.querySelector('input[name="payment"]:checked').value;
            
            // Validation step
            if (selectedPaymentMethod === 'Card') {
                const cardNumber = document.getElementById('card-number').value;
                const cardName = document.getElementById('card-name').value;
                const expiryDate = document.getElementById('expiry-date').value;
                const cvv = document.getElementById('cvv').value;

                if (!cardNumber || !cardName || !expiryDate || !cvv) {
                    alert('Please fill in all card details.');
                    return;
                }
            } else if (selectedPaymentMethod === 'UPI') {
                const upiId = document.getElementById('upi-id').value;
                if (!upiId) {
                    alert('Please enter your UPI ID.');
                    return;
                }
            } else if (selectedPaymentMethod === 'Net Banking') {
                const bankName = document.getElementById('bank-name').value;
                const accountNumber = document.getElementById('account-number').value;
                const password = document.getElementById('password').value;

                if (!bankName || !accountNumber || !password) {
                    alert('Please enter your bank details.');
                    return;
                }
            }
            
            alert(`Payment confirmed! Your order has been placed with ${selectedPaymentMethod}.`);
            cart = [];
            saveCart();
            renderCart();
            modal.style.display = "none";
        });
    }
    
    function renderSummary() {
        summaryItemsList.innerHTML = '';
        let totalPrice = 0;
        
        cart.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.name} x ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            `;
            summaryItemsList.appendChild(li);
            totalPrice += item.price * item.quantity;
        });
        summaryTotalElement.textContent = `$${totalPrice.toFixed(2)}`;
    }

    // Initial render based on the current page
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    } else {
        renderProducts();
    }
});