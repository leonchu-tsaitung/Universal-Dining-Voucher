// Voucher Detail Page Controller
// Handles voucher detail page functionality

const VoucherDetailPage = {
    // Page state
    voucher: null,
    map: null,
    mapMarkers: [],

    // Initialize page
    async init() {
        console.log('Initializing Voucher Detail Page');

        // Load voucher data from URL params or storage
        await this.loadVoucherData();

        // Initialize restaurant module
        if (window.RestaurantModule) {
            await window.RestaurantModule.init();
        }

        // Render page content
        this.render();

        // Setup event listeners and map
        this.setupEventListeners();
        this.setupFilterListeners();
        this.initMap();
    },

    // Load voucher data
    async loadVoucherData() {
        try {
            // First, try to get data from session storage
            const storedVoucher = sessionStorage.getItem('selectedVoucher');
            if (storedVoucher) {
                this.voucher = JSON.parse(storedVoucher);
                return;
            }

            // Fallback to URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const voucherId = urlParams.get('voucher');

            if (voucherId) {
                this.voucher = await this.fetchVoucherById(voucherId);
            } else {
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
        const container = document.getElementById('voucherDetailDisplay');
        if (!container || !this.voucher) return;

        container.innerHTML = `
            <div class="voucher-display-main">
                <div class="voucher-display-value">
                    <span class="currency">${this.voucher.currency}</span>
                    <span class="value">${this.voucher.value}</span>
                </div>
                <div class="voucher-display-info">
                    <h3 class="name">${this.voucher.name}</h3>
                    <p class="brand">由 ${this.voucher.brandPartner} 提供</p>
                </div>
            </div>
            <div class="voucher-display-meta">
                <div class="meta-item">
                    <span>狀態</span>
                    <strong class="status-${this.voucher.status}">${this.getStatusText(this.voucher.status)}</strong>
                </div>
                <div class="meta-item">
                    <span>有效期限</span>
                    <strong>${this.formatDate(this.voucher.validUntil)}</strong>
                </div>
                <div class="meta-item">
                    <span>最低消費</span>
                    <strong>${this.voucher.currency}${this.voucher.minOrderAmount}</strong>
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

        // After rendering the filters, upgrade the DOM to initialize MDL components
        setTimeout(() => {
            if (typeof componentHandler !== 'undefined') {
                componentHandler.upgradeDom();
            }
        }, 100);
    },

    // Setup filter event listeners
    setupFilterListeners() {
        if (!window.RestaurantModule) return;

        // Use a timeout to ensure the filter elements are in the DOM
        setTimeout(() => {
            // Set up the listeners in the RestaurantModule
            window.RestaurantModule.setupFilterListeners();

            // Override the module's update function to call this page's render function
            window.RestaurantModule.updateRestaurantList = () => {
                this.renderRestaurantList();
                this.updateMapMarkers(); // Update map on filter change
            };
        }, 200); // A slightly longer timeout to be safe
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

        // Update map markers if map is visible
        if (this.map && document.getElementById('mapContainer').style.display !== 'none') {
            this.updateMapMarkers();
        }
    },

    // Initialize map
    initMap() {
        if (document.getElementById('map')) {
            this.map = L.map('map').setView([23.9738, 120.982], 7); // Center on Taiwan

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(this.map);

            console.log('Map initialized');
        }
    },

    // Update map markers
    updateMapMarkers() {
        if (!this.map) return;

        // 1. Clear existing markers
        this.mapMarkers.forEach(marker => this.map.removeLayer(marker));
        this.mapMarkers = [];

        // 2. Get filtered restaurants
        const restaurants = window.RestaurantModule.getFilteredRestaurants();
        if (restaurants.length === 0) return;

        // 3. Add new markers
        const markerBounds = [];
        restaurants.forEach(restaurant => {
            if (restaurant.coordinates && restaurant.coordinates.lat && restaurant.coordinates.lng) {
                const marker = L.marker([restaurant.coordinates.lat, restaurant.coordinates.lng]);
                marker.bindPopup(`<b>${restaurant.name}</b><br>${restaurant.address}`);
                this.map.addLayer(marker);
                this.mapMarkers.push(marker);
                markerBounds.push([restaurant.coordinates.lat, restaurant.coordinates.lng]);
            }
        });

        // 4. Adjust map view to fit markers
        if (markerBounds.length > 0) {
            this.map.fitBounds(markerBounds, { padding: [50, 50] });
        }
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
        const listContainer = document.getElementById('restaurantList');
        const mapContainer = document.getElementById('mapContainer');

        if (view === 'list') {
            listBtn.classList.add('active');
            mapBtn.classList.remove('active');
            listContainer.style.display = 'flex';
            mapContainer.style.display = 'none';
        } else if (view === 'map') {
            listBtn.classList.remove('active');
            mapBtn.classList.add('active');
            listContainer.style.display = 'none';
            mapContainer.style.display = 'block';
            
            // Invalidate map size and update markers
            setTimeout(() => {
                if (this.map) {
                    this.map.invalidateSize();
                    this.updateMapMarkers();
                }
            }, 10);
        }
    },



    // Use voucher (navigate to usage page)
    useVoucher() {
        // Store voucher data for next page
        if (this.voucher) {
            sessionStorage.setItem('selectedVoucher', JSON.stringify(this.voucher));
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