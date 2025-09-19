// Voucher Detail Page Controller
// Handles voucher detail page functionality

const VoucherDetailPage = {
    // Page state
    voucher: null,
    selectedRestaurant: null,

    // Initialize page
    async init() {
        console.log('Initializing Voucher Detail Page');

        // Load voucher data from URL params or storage
        await this.loadVoucherData();

        // Initialize restaurant module
        if (window.RestaurantModule) {
            await window.RestaurantModule.init();
            this.setupRestaurantListeners();
        }

        // Render page content
        this.render();

        // Setup event listeners
        this.setupEventListeners();
    },

    // Load voucher data
    async loadVoucherData() {
        try {
            // Try to get voucher from URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const voucherId = urlParams.get('voucher');

            if (voucherId) {
                // Load from API or storage
                this.voucher = await this.fetchVoucherById(voucherId);
            } else {
                // Use default voucher data
                this.voucher = await this.getDefaultVoucher();
            }
        } catch (error) {
            console.error('Failed to load voucher data:', error);
            this.voucher = await this.getDefaultVoucher();
        }
    },

    // Fetch voucher by ID (can be extended to use real API)
    async fetchVoucherById(id) {
        try {
            const response = await fetch('../data/vouchers.json');
            const voucher = await response.json();
            return voucher;
        } catch (error) {
            return this.getDefaultVoucher();
        }
    },

    // Get default voucher data
    async getDefaultVoucher() {
        return {
            id: 'voucher_001',
            name: '通用餐飲折價券',
            value: 100,
            currency: 'NT$',
            status: 'active',
            validUntil: '2024-12-31',
            description: '全台餐廳通用折價券',
            terms: [
                '適用於所有合作餐廳',
                '單筆消費滿 500 元可使用',
                '不可與其他優惠併用',
                '有效期限至 2024-12-31',
                '每次消費限用一張',
                '不得轉讓或販售'
            ],
            applicableRestaurants: ['all'],
            minOrderAmount: 500,
            maxDiscount: 100,
            usageLimit: 1,
            issueDate: '2024-01-01',
            category: 'dining',
            brandPartner: '全台餐廳聯盟'
        };
    },

    // Render page content
    render() {
        this.renderVoucherPreview();
        this.renderVoucherTerms();
        this.renderRestaurantSection();
    },

    // Render voucher preview
    renderVoucherPreview() {
        const container = document.getElementById('voucherPreviewCard');
        if (!container || !this.voucher) return;

        container.innerHTML = `
            <div class="voucher-design">
                <div class="voucher-pattern">
                    <i class="material-icons">restaurant</i>
                </div>
                <h3 class="voucher-value">${this.voucher.currency}${this.voucher.value} <small>折價券</small></h3>
                <p class="voucher-name">${this.voucher.name}</p>
            </div>
            <div class="voucher-info">
                <div class="voucher-details">
                    <p>有效期限: <span>${this.formatDate(this.voucher.validUntil)}</span></p>
                    <span class="voucher-status ${this.voucher.status}">
                        ${this.getStatusText(this.voucher.status)}
                    </span>
                </div>
                <div class="voucher-details">
                    <p>最低消費: <span>${this.voucher.currency}${this.voucher.minOrderAmount}</span></p>
                    <p>品牌: <span>${this.voucher.brandPartner}</span></p>
                </div>
            </div>
        `;
    },

    // Render voucher terms
    renderVoucherTerms() {
        const container = document.getElementById('voucherTerms');
        if (!container || !this.voucher) return;

        if (this.voucher.terms && this.voucher.terms.length > 0) {
            container.innerHTML = `
                <ul>
                    ${this.voucher.terms.map(term => `<li>${term}</li>`).join('')}
                </ul>
            `;
        } else {
            container.innerHTML = '<p>暫無使用條款</p>';
        }
    },

    // Render restaurant section
    renderRestaurantSection() {
        // Update total count
        const totalCountElement = document.getElementById('totalRestaurantCount');
        if (totalCountElement && window.RestaurantModule) {
            totalCountElement.textContent = window.RestaurantModule.getAllRestaurants().length;
        }

        // Render filters
        this.renderRestaurantFilters();

        // Render restaurant list
        this.renderRestaurantList();
    },

    // Render restaurant filters
    renderRestaurantFilters() {
        const container = document.getElementById('restaurantFilters');
        if (!container || !window.RestaurantModule) return;

        container.innerHTML = window.RestaurantModule.renderFilterSection();
    },

    // Render restaurant list
    renderRestaurantList() {
        const container = document.getElementById('restaurantList');
        const countElement = document.getElementById('restaurantCount');

        if (!container || !window.RestaurantModule) return;

        const restaurants = window.RestaurantModule.getFilteredRestaurants();

        container.innerHTML = window.RestaurantModule.renderRestaurantList();

        if (countElement) {
            countElement.textContent = restaurants.length;
        }
    },

    // Setup restaurant event listeners
    setupRestaurantListeners() {
        if (!window.RestaurantModule) return;

        // Override restaurant selection to use page-specific logic
        const originalSelectRestaurant = window.RestaurantModule.selectRestaurant;
        window.RestaurantModule.selectRestaurant = (restaurantId) => {
            this.selectRestaurant(restaurantId);
        };

        // Setup filter listeners
        setTimeout(() => {
            window.RestaurantModule.setupFilterListeners();

            // Override update method to use page elements
            const originalUpdate = window.RestaurantModule.updateRestaurantList;
            window.RestaurantModule.updateRestaurantList = () => {
                this.renderRestaurantList();
            };
        }, 100);
    },

    // Setup page event listeners
    setupEventListeners() {
        // View toggle buttons
        const listViewBtn = document.getElementById('listViewBtn');
        const mapViewBtn = document.getElementById('mapViewBtn');

        if (listViewBtn) {
            listViewBtn.addEventListener('click', () => this.switchView('list'));
        }

        if (mapViewBtn) {
            mapViewBtn.addEventListener('click', () => this.switchView('map'));
        }

        // Handle browser back button
        window.addEventListener('popstate', () => {
            this.goBack();
        });
    },

    // Switch between list and map view
    switchView(view) {
        const listBtn = document.getElementById('listViewBtn');
        const mapBtn = document.getElementById('mapViewBtn');
        const restaurantList = document.getElementById('restaurantList');

        if (view === 'list') {
            listBtn.classList.add('active');
            mapBtn.classList.remove('active');
            restaurantList.style.display = 'flex';
            // Hide map container when implemented
        } else if (view === 'map') {
            listBtn.classList.remove('active');
            mapBtn.classList.add('active');
            restaurantList.style.display = 'none';
            // Show map container when implemented
            alert('地圖檢視將在 Sprint 4 實作');
        }
    },

    // Select restaurant
    selectRestaurant(restaurantId) {
        if (!window.RestaurantModule) return;

        const restaurant = window.RestaurantModule.getRestaurantById(restaurantId);
        if (!restaurant) {
            console.error('Restaurant not found:', restaurantId);
            return;
        }

        this.selectedRestaurant = restaurant;
        console.log('Selected restaurant:', restaurant);

        // Show selection confirmation
        this.showRestaurantSelection(restaurant);
    },

    // Show restaurant selection confirmation
    showRestaurantSelection(restaurant) {
        const message = `
已選擇餐廳: ${restaurant.name}

📍 地址: ${restaurant.address}
📞 電話: ${restaurant.phone}
⭐ 評分: ${restaurant.rating}
💰 價位: ${this.getPriceRangeDisplay(restaurant.priceRange)}
🕒 營業時間: ${restaurant.openHours}

${restaurant.description}

確認選擇此餐廳使用優惠券？
        `;

        if (confirm(message)) {
            this.useVoucher();
        }
    },

    // Use voucher (navigate to usage page)
    useVoucher() {
        // Store voucher and restaurant data for next page
        if (this.voucher) {
            sessionStorage.setItem('selectedVoucher', JSON.stringify(this.voucher));
        }
        if (this.selectedRestaurant) {
            sessionStorage.setItem('selectedRestaurant', JSON.stringify(this.selectedRestaurant));
        }

        // Navigate to usage page (Sprint 3 feature)
        window.location.href = '../pages/use-voucher.html';
    },

    // Go back to previous page
    goBack() {
        // Check if we came from within the app
        if (document.referrer && document.referrer.includes('/src/')) {
            window.history.back();
        } else {
            // Go to home page
            window.location.href = '../index.html';
        }
    },

    // Utility methods
    formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    },

    getStatusText(status) {
        const statusTexts = {
            'active': '可使用',
            'used': '已使用',
            'expired': '已過期',
            'inactive': '未啟用'
        };
        return statusTexts[status] || '未知狀態';
    },

    getPriceRangeDisplay(priceRange) {
        const priceMap = {
            '$': '經濟實惠',
            '$$': '中等價位',
            '$$$': '較高價位',
            '$$$$': '高級餐廳'
        };
        return priceMap[priceRange] || priceRange;
    }
};

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    VoucherDetailPage.init();
});

// Export for debugging
window.VoucherDetailPage = VoucherDetailPage;