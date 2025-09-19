// Universal Dining Voucher Application Utilities
// Shared utilities and data management

const AppUtils = {
    // Format date to Chinese format
    formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    },

    // Get voucher status text
    getStatusText(status) {
        const statusTexts = {
            'active': '可使用',
            'used': '已使用',
            'expired': '已過期',
            'inactive': '未啟用'
        };
        return statusTexts[status] || '未知狀態';
    },

    // Get price range display
    getPriceRangeDisplay(priceRange) {
        const priceMap = {
            '$': '經濟實惠',
            '$$': '中等價位',
            '$$$': '較高價位',
            '$$$$': '高級餐廳'
        };
        return priceMap[priceRange] || priceRange;
    },

    // Show loading spinner in a container
    showLoading(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="loading">
                    <div class="mdl-spinner mdl-js-spinner is-active"></div>
                </div>
            `;
            if (typeof componentHandler !== 'undefined') {
                componentHandler.upgradeAllRegistered();
            }
        }
    },

    // Hide loading spinner
    hideLoading(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            const loading = container.querySelector('.loading');
            if (loading) {
                loading.remove();
            }
        }
    },

    // Store data in session storage
    storeData(key, data) {
        try {
            sessionStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('Failed to store data:', error);
        }
    },

    // Retrieve data from session storage
    retrieveData(key) {
        try {
            const data = sessionStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to retrieve data:', error);
            return null;
        }
    },

    // Clear session data
    clearSessionData() {
        try {
            sessionStorage.removeItem('selectedVoucher');
            sessionStorage.removeItem('selectedRestaurant');
        } catch (error) {
            console.error('Failed to clear session data:', error);
        }
    },

    // Navigate to a page with optional data
    navigateToPage(page, data = null) {
        if (data) {
            this.storeData('navigationData', data);
        }

        switch(page) {
            case 'home':
                window.location.href = '../index.html';
                break;
            case 'voucher-detail':
                window.location.href = '../pages/voucher-detail.html';
                break;
            case 'use-voucher':
                window.location.href = '../pages/use-voucher.html';
                break;
            default:
                console.error('Unknown page:', page);
        }
    },

    // Get current page name from URL
    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('voucher-detail')) {
            return 'voucher-detail';
        } else if (path.includes('use-voucher')) {
            return 'use-voucher';
        } else {
            return 'home';
        }
    },

    // Update page title
    updatePageTitle(title) {
        document.title = title;
    },

    // Validate voucher
    validateVoucher(voucher) {
        if (!voucher) return { valid: false, reason: 'voucher_not_found' };

        const now = new Date();
        const expiryDate = new Date(voucher.validUntil);

        // Check if expired
        if (now > expiryDate) {
            return { valid: false, reason: 'voucher_expired' };
        }

        // Check if active
        if (voucher.status !== 'active') {
            return { valid: false, reason: 'voucher_inactive' };
        }

        return { valid: true };
    },

    // Check if voucher can be used at restaurant
    canUseVoucherAtRestaurant(voucher, restaurant) {
        if (!voucher || !restaurant) return false;

        // If voucher applies to all restaurants
        if (voucher.applicableRestaurants && voucher.applicableRestaurants.includes('all')) {
            return true;
        }

        // Check if restaurant ID is in applicable list
        return voucher.applicableRestaurants && voucher.applicableRestaurants.includes(restaurant.id);
    },

    // Generate usage code
    generateUsageCode(voucher) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        return `${voucher.id.toUpperCase()}-${timestamp}-${random}`;
    }
};

// Export for use in other modules
window.AppUtils = AppUtils;