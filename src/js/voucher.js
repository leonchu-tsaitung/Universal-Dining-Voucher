// Voucher-specific functionality
// This file handles voucher-related operations

const VoucherModule = {
    // Voucher states
    STATES: {
        ACTIVE: 'active',
        USED: 'used',
        EXPIRED: 'expired',
        INACTIVE: 'inactive'
    },

    // Render voucher card with enhanced styling
    renderVoucherCard(voucher, container) {
        if (!voucher || !container) return;

        const voucherElement = document.createElement('div');
        voucherElement.className = 'voucher-card';
        voucherElement.onclick = () => this.handleVoucherClick(voucher);

        voucherElement.innerHTML = `
            <div class="voucher-design">
                <div class="voucher-pattern">
                    <i class="material-icons">${this.getVoucherIcon(voucher.category)}</i>
                </div>
                <h2 class="voucher-value">
                    ${voucher.currency}${voucher.value}
                    <small>折價券</small>
                </h2>
                <p class="voucher-name">${voucher.name}</p>
            </div>
            <div class="voucher-info">
                <div class="voucher-details">
                    <p>有效期限: <span>${this.formatDate(voucher.validUntil)}</span></p>
                    <span class="voucher-status ${voucher.status}">
                        ${this.getStatusText(voucher.status)}
                    </span>
                </div>
                <div class="voucher-details">
                    <p>最低消費: <span>${voucher.currency}${voucher.minOrderAmount}</span></p>
                    <p>品牌: <span>${voucher.brandPartner}</span></p>
                </div>
                <div class="voucher-action">
                    <button onclick="event.stopPropagation(); VoucherModule.showVoucherDetails('${voucher.id}')">
                        查看詳情
                        <i class="material-icons" style="font-size: 16px; vertical-align: middle;">arrow_forward</i>
                    </button>
                </div>
            </div>
        `;

        container.appendChild(voucherElement);
    },

    // Get appropriate icon for voucher category
    getVoucherIcon(category) {
        const icons = {
            dining: 'restaurant',
            shopping: 'shopping_cart',
            entertainment: 'movie',
            travel: 'flight',
            default: 'local_offer'
        };
        return icons[category] || icons.default;
    },

    // Get status text in Chinese
    getStatusText(status) {
        const statusTexts = {
            [this.STATES.ACTIVE]: '可使用',
            [this.STATES.USED]: '已使用',
            [this.STATES.EXPIRED]: '已過期',
            [this.STATES.INACTIVE]: '未啟用'
        };
        return statusTexts[status] || '未知狀態';
    },

    // Format date to Chinese format
    formatDate(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    },

    // Handle voucher click
    handleVoucherClick(voucher) {
        console.log('Voucher clicked:', voucher);

        // Store selected voucher
        if (window.App) {
            window.App.state.selectedVoucher = voucher;
            // Navigate to detail page
            window.App.navigate('voucher-detail');
        } else {
            // Fallback for Sprint 1 compatibility
            this.showVoucherPreview(voucher);
        }
    },

    // Show voucher preview in alert (Sprint 1 implementation)
    showVoucherPreview(voucher) {
        const terms = voucher.terms ? voucher.terms.join('\n• ') : '暫無使用條款';

        const message = `
【${voucher.name}】

💰 面值: ${voucher.currency}${voucher.value}
📅 有效期限: ${this.formatDate(voucher.validUntil)}
💳 狀態: ${this.getStatusText(voucher.status)}
🏪 適用商家: ${voucher.brandPartner}
💵 最低消費: ${voucher.currency}${voucher.minOrderAmount}

📋 使用條款:
• ${terms}

🎯 Sprint 2 將實作完整的券說明頁面
        `;

        alert(message);
    },

    // Show voucher details - Navigate to detail page
    showVoucherDetails(voucherId) {
        console.log('Show voucher details for:', voucherId);

        // Navigate to voucher detail page
        if (window.App) {
            window.App.navigate('voucher-detail');
        } else {
            alert('券詳細頁面導航需要主應用程式');
        }
    },

    // Validate voucher (for future use)
    validateVoucher(voucher) {
        if (!voucher) return false;

        const now = new Date();
        const expiryDate = new Date(voucher.validUntil);

        // Check if expired
        if (now > expiryDate) {
            return { valid: false, reason: 'voucher_expired' };
        }

        // Check if active
        if (voucher.status !== this.STATES.ACTIVE) {
            return { valid: false, reason: 'voucher_inactive' };
        }

        return { valid: true };
    },

    // Check if voucher can be used at restaurant
    canUseAtRestaurant(voucher, restaurant) {
        if (!voucher || !restaurant) return false;

        // If voucher applies to all restaurants
        if (voucher.applicableRestaurants.includes('all')) {
            return true;
        }

        // Check if restaurant ID is in applicable list
        return voucher.applicableRestaurants.includes(restaurant.id);
    },

    // Generate voucher usage code (for future use)
    generateUsageCode(voucher) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        return `${voucher.id.toUpperCase()}-${timestamp}-${random}`;
    }
};

// Add CSS for status styling
const statusCSS = `
    .voucher-status.active {
        background: #4caf50;
    }
    .voucher-status.used {
        background: #9e9e9e;
    }
    .voucher-status.expired {
        background: #f44336;
    }
    .voucher-status.inactive {
        background: #ff9800;
    }
`;

// Inject status CSS
const style = document.createElement('style');
style.textContent = statusCSS;
document.head.appendChild(style);

// Export for use in other modules
window.VoucherModule = VoucherModule;