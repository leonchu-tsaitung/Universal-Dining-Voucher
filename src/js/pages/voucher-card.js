// Voucher Card Standalone Component
// Handles embedded voucher card functionality

const VoucherCard = {
    // Card state
    voucher: null,
    parentOrigin: null,

    // Initialize card
    async init() {
        console.log('Initializing Voucher Card Component');

        // Detect parent origin for secure communication
        this.detectParentOrigin();

        // Load voucher data
        await this.loadVoucherData();

        // Render voucher card
        this.render();

        // Setup communication with parent
        this.setupParentCommunication();

        // Notify parent that card is ready
        this.notifyParent('cardReady', {
            height: document.body.scrollHeight
        });
    },

    // Detect parent window origin
    detectParentOrigin() {
        try {
            // Try to get parent origin
            if (window.parent !== window) {
                // For local file system, origin will be null
                this.parentOrigin = window.location.origin || 'null';
                console.log('Running in iframe, parent origin:', this.parentOrigin);
            }
        } catch (error) {
            console.log('Cannot access parent origin due to CORS policy');
            this.parentOrigin = 'null'; // Fallback for local files
        }
    },

    // Load voucher data
    async loadVoucherData() {
        try {
            // Try to get voucher ID from URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const voucherId = urlParams.get('id');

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

    // Fetch voucher by ID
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

    // Render voucher card
    render() {
        const container = document.getElementById('voucherCard');
        if (!container || !this.voucher) return;

        container.innerHTML = `
            <div class="voucher-design">
                <div class="voucher-pattern">
                    <i class="material-icons">restaurant</i>
                </div>
                <h2 class="voucher-value">
                    ${this.voucher.currency}${this.voucher.value}
                    <small>折價券</small>
                </h2>
                <p class="voucher-name">${this.voucher.name}</p>
            </div>
            <div class="voucher-info">
                <div class="voucher-details">
                    <p>有效期限: <span>${this.formatDate(this.voucher.validUntil)}</span></p>
                    <span class="voucher-status ${this.voucher.status}">
                        ${this.getStatusText(this.voucher.status)}
                    </span>
                </div>
                <div class="voucher-meta">
                    <span>最低消費: ${this.voucher.currency}${this.voucher.minOrderAmount}</span>
                    <span>${this.voucher.brandPartner}</span>
                </div>
                <div class="voucher-action-hint">
                    <p>
                        <i class="material-icons">touch_app</i>
                        點擊查看詳情
                    </p>
                </div>
            </div>
        `;

        // Update iframe height after rendering
        setTimeout(() => {
            this.notifyParent('updateHeight', {
                height: document.body.scrollHeight
            });
        }, 100);
    },

    // Handle card click
    handleClick() {
        console.log('Voucher card clicked');

        // Add click animation
        this.addClickAnimation();

        // Notify parent window about click
        this.notifyParent('voucherClick', {
            voucher: this.voucher,
            action: 'viewDetails'
        });

        // Also try direct navigation as fallback
        if (window.parent === window) {
            // Not in iframe, navigate directly
            this.navigateToDetails();
        }
    },

    // Add click animation
    addClickAnimation() {
        const card = document.getElementById('voucherCard');
        if (card) {
            card.style.transform = 'scale(0.98)';
            setTimeout(() => {
                card.style.transform = '';
            }, 150);
        }
    },

    // Navigate to details (fallback for standalone usage)
    navigateToDetails() {
        if (this.voucher) {
            sessionStorage.setItem('selectedVoucher', JSON.stringify(this.voucher));
            window.location.href = './voucher-detail.html';
        }
    },

    // Setup communication with parent window
    setupParentCommunication() {
        // Listen for messages from parent
        window.addEventListener('message', (event) => {
            // Verify origin for security - allow null for local file system
            const allowedOrigins = [this.parentOrigin, 'null'];
            if (this.parentOrigin && !allowedOrigins.includes(event.origin)) {
                console.warn('Received message from unauthorized origin:', event.origin);
                return;
            }

            // Validate message structure
            if (!event.data || typeof event.data !== 'object') {
                console.warn('Invalid message format received');
                return;
            }

            const { type, data } = event.data;

            switch (type) {
                case 'updateVoucher':
                    this.updateVoucher(data.voucher);
                    break;
                case 'refreshCard':
                    this.refresh();
                    break;
                case 'getCardData':
                    this.sendCardData();
                    break;
                case 'toggleDebug':
                    this.toggleDebugMode();
                    break;
                default:
                    console.log('Unknown message type:', type);
            }
        });
    },

    // Notify parent window
    notifyParent(type, data = {}) {
        if (window.parent !== window) {
            try {
                window.parent.postMessage({
                    type: type,
                    data: data,
                    source: 'voucherCard',
                    timestamp: Date.now()
                }, '*');
            } catch (error) {
                console.error('Failed to notify parent:', error);
            }
        }
    },

    // Update voucher data
    updateVoucher(newVoucher) {
        this.voucher = newVoucher;
        this.render();
    },

    // Refresh card
    async refresh() {
        await this.loadVoucherData();
        this.render();
    },

    // Send card data to parent
    sendCardData() {
        this.notifyParent('cardData', {
            voucher: this.voucher,
            height: document.body.scrollHeight,
            width: document.body.scrollWidth
        });
    },

    // Utility methods
    formatDate(dateString) {
        if (window.AppUtils) {
            return window.AppUtils.formatDate(dateString);
        }

        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}/${month}/${day}`;
    },

    getStatusText(status) {
        if (window.AppUtils) {
            return window.AppUtils.getStatusText(status);
        }

        const statusTexts = {
            'active': '可使用',
            'used': '已使用',
            'expired': '已過期',
            'inactive': '未啟用'
        };
        return statusTexts[status] || '未知狀態';
    },

    // Debug helpers
    enableDebugMode() {
        const debugInfo = document.getElementById('debugInfo');
        if (debugInfo) {
            debugInfo.style.display = 'block';
        }
        console.log('Debug mode enabled for voucher card');
    },

    toggleDebugMode() {
        const debugInfo = document.getElementById('debugInfo');
        if (debugInfo) {
            debugInfo.style.display = debugInfo.style.display === 'none' ? 'block' : 'none';
        }
        console.log('Debug mode toggled for voucher card');
    },

    getCardInfo() {
        return {
            voucher: this.voucher,
            dimensions: {
                height: document.body.scrollHeight,
                width: document.body.scrollWidth
            },
            isInIframe: window.parent !== window,
            parentOrigin: this.parentOrigin
        };
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    VoucherCard.init();
});

// Expose for iframe communication and debugging
window.VoucherCard = VoucherCard;

// Auto-resize handling
window.addEventListener('resize', () => {
    setTimeout(() => {
        VoucherCard.notifyParent('updateHeight', {
            height: document.body.scrollHeight
        });
    }, 100);
});