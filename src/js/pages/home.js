// Home Page Controller
// Handles member center homepage functionality

const HomePage = {
    // Page state
    voucher: null,
    debugMode: false,

    // Initialize page
    async init() {
        console.log('Initializing Home Page');

        // Load voucher data
        await this.loadVoucherData();

        // Setup iframe communication
        this.setupIframeCommunication();

        // Setup event listeners
        this.setupEventListeners();

        // Initialize iframe
        this.initializeVoucherIframe();

        // Enable debug mode for local development
        this.enableDebugMode();
    },

    // Enable debug mode for development
    enableDebugMode() {
        // Enable debug mode if running locally
        if (window.location.protocol === 'file:' || window.location.hostname === 'localhost') {
            this.debugMode = true;
            console.log('Debug mode enabled for local development');

            // Add debug controls
            this.addDebugControls();
        }
    },

    // Add debug controls for testing iframe communication
    addDebugControls() {
        if (!this.debugMode) return;

        const debugPanel = document.createElement('div');
        debugPanel.innerHTML = `
            <div style="position: fixed; top: 10px; right: 10px; background: #f0f0f0; padding: 10px; border-radius: 5px; font-size: 12px; z-index: 1000;">
                <strong>Debug Controls</strong><br>
                <button onclick="HomePage.refreshVoucherIframe()">Refresh Iframe</button><br>
                <button onclick="HomePage.getIframeVoucherData()">Get Card Data</button><br>
                <button onclick="HomePage.toggleDebugInfo()">Toggle Debug Info</button>
            </div>
        `;
        document.body.appendChild(debugPanel);
    },

    // Toggle debug info visibility
    toggleDebugInfo() {
        const iframe = document.getElementById('voucherIframe');
        if (iframe && iframe.contentWindow) {
            const targetOrigin = window.location.origin || '*';
            iframe.contentWindow.postMessage({
                type: 'toggleDebug',
                source: 'memberCenter'
            }, targetOrigin);
        }
    },

    // Load voucher data
    async loadVoucherData() {
        try {
            // Load voucher data from JSON file
            const response = await fetch('data/vouchers.json');
            this.voucher = await response.json();
        } catch (error) {
            console.log('Using inline voucher data');
            // Fallback to inline data
            this.voucher = {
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
        }
    },

    // Initialize voucher iframe
    initializeVoucherIframe() {
        const iframe = document.getElementById('voucherIframe');
        if (!iframe) return;

        // Set up iframe load handler
        iframe.addEventListener('load', () => {
            console.log('Voucher iframe loaded');
            this.sendVoucherDataToIframe();
        });

        // Handle iframe errors
        iframe.addEventListener('error', () => {
            console.error('Failed to load voucher iframe');
            this.showIframeFallback();
        });
    },

    // Setup iframe communication
    setupIframeCommunication() {
        window.addEventListener('message', (event) => {
            // Verify origin for security - allow null for local file system
            const allowedOrigins = [window.location.origin, 'null'];
            if (!allowedOrigins.includes(event.origin)) {
                console.warn('Received message from unauthorized origin:', event.origin);
                return;
            }

            // Validate message structure
            if (!event.data || typeof event.data !== 'object') {
                console.warn('Invalid message format received');
                return;
            }

            const { type, data, source } = event.data;

            // Only handle messages from voucher card
            if (source !== 'voucherCard') {
                console.log('Ignoring message from unknown source:', source);
                return;
            }

            switch (type) {
                case 'cardReady':
                    console.log('Voucher card is ready');
                    this.handleCardReady(data);
                    break;
                case 'voucherClick':
                    console.log('Voucher card clicked');
                    this.handleVoucherClick(data);
                    break;
                case 'updateHeight':
                    console.log('Updating iframe height:', data.height);
                    this.updateIframeHeight(data.height);
                    break;
                case 'cardData':
                    console.log('Received card data:', data);
                    break;
                default:
                    console.log('Unknown message type from iframe:', type);
            }
        });
    },

    // Send voucher data to iframe
    sendVoucherDataToIframe() {
        const iframe = document.getElementById('voucherIframe');
        if (iframe && iframe.contentWindow && this.voucher) {
            const targetOrigin = window.location.origin || '*';
            iframe.contentWindow.postMessage({
                type: 'updateVoucher',
                data: { voucher: this.voucher },
                source: 'memberCenter'
            }, targetOrigin);
        }
    },

    // Handle card ready event
    handleCardReady(data) {
        if (data.height) {
            this.updateIframeHeight(data.height);
        }
        // Send initial voucher data
        this.sendVoucherDataToIframe();
    },

    // Update iframe height
    updateIframeHeight(height) {
        const iframe = document.getElementById('voucherIframe');
        if (iframe) {
            iframe.style.height = `${height}px`;
        }
    },

    // Show iframe fallback
    showIframeFallback() {
        const container = document.getElementById('voucherContainer');
        if (container) {
            container.innerHTML = `
                <div class="iframe-fallback">
                    <p>券面載入失敗，請<a href="pages/voucher-card.html" target="_blank">點擊此處查看券面</a></p>
                </div>
            `;
        }
    },

    // Setup event listeners
    setupEventListeners() {
        // Navigation menu clicks
        document.addEventListener('click', (e) => {
            if (e.target.matches('a[href^="#"]')) {
                e.preventDefault();
                const page = e.target.getAttribute('href').substring(1);
                this.navigate(page);
            }
        });

        // Service card clicks
        const serviceCards = document.querySelectorAll('.service-card');
        serviceCards.forEach(card => {
            card.addEventListener('click', () => {
                alert('此功能為展示用途，實際功能將在完整版本中提供');
            });
        });
    },

    // Handle voucher click (from iframe)
    handleVoucherClick(data) {
        console.log('Voucher clicked! Navigating to detail page...');

        // Get voucher data from iframe or use local data
        const voucher = data.voucher || this.voucher;

        // Store voucher data for detail page
        if (voucher) {
            sessionStorage.setItem('selectedVoucher', JSON.stringify(voucher));
        }

        // Navigate to detail page
        window.location.href = 'pages/voucher-detail.html';
    },

    // Navigation handler
    navigate(page) {
        switch(page) {
            case 'home':
            case 'vouchers':
                // Already on home page, just scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
                break;
            case 'profile':
                alert('個人資料頁面將在後續版本中實作');
                break;
            case 'settings':
                alert('設定頁面將在後續版本中實作');
                break;
            default:
                console.log('Unknown page:', page);
        }
    },

    // Refresh voucher iframe
    refreshVoucherIframe() {
        const iframe = document.getElementById('voucherIframe');
        if (iframe && iframe.contentWindow) {
            const targetOrigin = window.location.origin || '*';
            iframe.contentWindow.postMessage({
                type: 'refreshCard',
                source: 'memberCenter'
            }, targetOrigin);
        }
    },

    // Get iframe voucher data
    getIframeVoucherData() {
        const iframe = document.getElementById('voucherIframe');
        if (iframe && iframe.contentWindow) {
            const targetOrigin = window.location.origin || '*';
            iframe.contentWindow.postMessage({
                type: 'getCardData',
                source: 'memberCenter'
            }, targetOrigin);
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

    // Show loading state
    showLoading() {
        const container = document.getElementById('voucherContainer');
        if (container) {
            container.innerHTML = `
                <div class="loading">
                    <div class="mdl-spinner mdl-js-spinner is-active"></div>
                </div>
            `;

            // Upgrade MDL components
            if (typeof componentHandler !== 'undefined') {
                componentHandler.upgradeAllRegistered();
            }
        }
    },

    // Hide loading state
    hideLoading() {
        const loading = document.querySelector('.loading');
        if (loading) {
            loading.remove();
        }
    }
};

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    HomePage.init();
});

// Export for debugging
window.HomePage = HomePage;