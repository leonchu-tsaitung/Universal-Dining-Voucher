// Restaurant Management Module
// Handles restaurant data loading, filtering, and rendering

const RestaurantModule = {
    // Restaurant data cache
    restaurants: [],
    filteredRestaurants: [],

    // Available filter options
    regions: ['台北市', '新北市'],
    types: ['中式料理', '西式料理', '日式料理', '韓式料理', '咖啡廳', '泰式料理', '港式料理', '印度料理', '美式料理', '素食料理'],

    // Initialize restaurant module
    async init() {
        console.log('Initializing Restaurant Module');
        await this.loadRestaurants();
        this.filteredRestaurants = [...this.restaurants];
    },

    // Load restaurant data
    async loadRestaurants() {
        try {
            const response = await fetch('data/restaurants.json');
            this.restaurants = await response.json();
            console.log(`Loaded ${this.restaurants.length} restaurants`);
        } catch (error) {
            console.log('Failed to load restaurants.json, using inline data');
            // Fallback inline data
            this.restaurants = [
                {
                    id: 'rest_001',
                    name: '美味小館',
                    type: '中式料理',
                    region: '台北市',
                    address: '台北市大安區復興南路一段123號',
                    phone: '02-2345-6789',
                    coordinates: { lat: 25.0330, lng: 121.5654 },
                    rating: 4.5,
                    priceRange: '$$',
                    openHours: '11:00-22:00',
                    acceptsVoucher: true,
                    description: '道地中式料理，招牌紅燒肉必點'
                },
                {
                    id: 'rest_002',
                    name: '義大利廚房',
                    type: '西式料理',
                    region: '台北市',
                    address: '台北市信義區忠孝東路五段68號',
                    phone: '02-2765-4321',
                    coordinates: { lat: 25.0401, lng: 121.5666 },
                    rating: 4.2,
                    priceRange: '$$$',
                    openHours: '17:00-23:00',
                    acceptsVoucher: true,
                    description: '正宗義式料理，手工義大利麵與薄餅'
                },
                {
                    id: 'rest_003',
                    name: '日式拉麵屋',
                    type: '日式料理',
                    region: '台北市',
                    address: '台北市中山區民生東路二段345號',
                    phone: '02-2567-8901',
                    coordinates: { lat: 25.0569, lng: 121.5344 },
                    rating: 4.3,
                    priceRange: '$$',
                    openHours: '11:30-21:30',
                    acceptsVoucher: true,
                    description: '濃郁豚骨拉麵，湯頭熬煮12小時'
                }
            ];
        }
    },

    // Get all restaurants
    getAllRestaurants() {
        return this.restaurants;
    },

    // Get filtered restaurants
    getFilteredRestaurants() {
        return this.filteredRestaurants;
    },

    // Get restaurant by ID
    getRestaurantById(id) {
        return this.restaurants.find(restaurant => restaurant.id === id);
    },

    // Filter restaurants
    filterRestaurants(filters = {}) {
        const { search = '', region = '', type = '' } = filters;

        this.filteredRestaurants = this.restaurants.filter(restaurant => {
            const matchesSearch = !search ||
                restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
                restaurant.description.toLowerCase().includes(search.toLowerCase());

            const matchesRegion = !region || restaurant.region === region;
            const matchesType = !type || restaurant.type === type;

            return matchesSearch && matchesRegion && matchesType && restaurant.acceptsVoucher;
        });

        return this.filteredRestaurants;
    },

    // Render restaurant list HTML
    renderRestaurantList(restaurants = null) {
        const restaurantsToRender = restaurants || this.filteredRestaurants;

        if (!restaurantsToRender || restaurantsToRender.length === 0) {
            return '<div class="no-restaurants"><p>沒有找到符合條件的餐廳</p></div>';
        }

        return restaurantsToRender.map(restaurant => this.renderRestaurantCard(restaurant)).join('');
    },

    // Render single restaurant card
    renderRestaurantCard(restaurant) {
        const priceRangeDisplay = this.getPriceRangeDisplay(restaurant.priceRange);
        const ratingStars = this.getRatingStars(restaurant.rating);

        return `
            <div class="restaurant-item" data-region="${restaurant.region}" data-type="${restaurant.type}" data-id="${restaurant.id}">
                <div class="restaurant-info">
                    <h6>${restaurant.name}</h6>
                    <p class="restaurant-meta">
                        <span class="type">${restaurant.type}</span> •
                        <span class="region">${restaurant.region}</span> •
                        <span class="price-range">${priceRangeDisplay}</span>
                        ${restaurant.rating ? ` • <span class="rating">${ratingStars} ${restaurant.rating}</span>` : ''}
                    </p>
                    <p class="restaurant-address">${restaurant.address}</p>
                    ${restaurant.description ? `<p class="restaurant-description">${restaurant.description}</p>` : ''}
                    ${restaurant.openHours ? `<p class="restaurant-hours">營業時間: ${restaurant.openHours}</p>` : ''}
                    ${restaurant.phone ? `<p class="restaurant-phone">電話: ${restaurant.phone}</p>` : ''}
                </div>
                <div class="restaurant-actions">
                    <button class="mdl-button mdl-js-button mdl-button--primary select-restaurant-btn"
                            onclick="RestaurantModule.selectRestaurant('${restaurant.id}')">
                        選擇餐廳
                    </button>
                </div>
            </div>
        `;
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

    // Get rating stars
    getRatingStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        let stars = '★'.repeat(fullStars);
        if (hasHalfStar) stars += '☆';
        return stars;
    },

    // Select restaurant
    selectRestaurant(restaurantId) {
        const restaurant = this.getRestaurantById(restaurantId);
        if (!restaurant) {
            console.error('Restaurant not found:', restaurantId);
            return;
        }

        console.log('Selected restaurant:', restaurant);

        // Store selected restaurant in app state
        if (window.App) {
            window.App.state.selectedRestaurant = restaurant;
        }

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
            // Navigate to use voucher page (Sprint 3 feature)
            if (window.App) {
                window.App.navigate('use-voucher');
            }
        }
    },

    // Render filter section
    renderFilterSection() {
        return `
            <div class="filter-section">
                <div class="mdl-textfield mdl-js-textfield">
                    <input class="mdl-textfield__input" type="text" id="restaurantSearch"
                           placeholder="搜尋餐廳名稱或描述...">
                    <label class="mdl-textfield__label" for="restaurantSearch">搜尋餐廳</label>
                </div>
                <select id="regionFilter" class="mdl-textfield__input">
                    <option value="">所有地區</option>
                    ${this.regions.map(region => `<option value="${region}">${region}</option>`).join('')}
                </select>
                <select id="typeFilter" class="mdl-textfield__input">
                    <option value="">所有類型</option>
                    ${this.types.map(type => `<option value="${type}">${type}</option>`).join('')}
                </select>
            </div>
        `;
    },

    // Setup filter event listeners
    setupFilterListeners() {
        const searchInput = document.getElementById('restaurantSearch');
        const regionFilter = document.getElementById('regionFilter');
        const typeFilter = document.getElementById('typeFilter');

        const handleFilter = () => {
            const filters = {
                search: searchInput?.value || '',
                region: regionFilter?.value || '',
                type: typeFilter?.value || ''
            };

            this.filterRestaurants(filters);
            this.updateRestaurantList();
        };

        if (searchInput) {
            searchInput.addEventListener('input', handleFilter);
        }
        if (regionFilter) {
            regionFilter.addEventListener('change', handleFilter);
        }
        if (typeFilter) {
            typeFilter.addEventListener('change', handleFilter);
        }
    },

    // Update restaurant list display
    updateRestaurantList() {
        const container = document.getElementById('restaurantList');
        if (container) {
            container.innerHTML = this.renderRestaurantList();

            // Update count
            const countElement = document.getElementById('restaurantCount');
            if (countElement) {
                countElement.textContent = this.filteredRestaurants.length;
            }

            // Upgrade MDL components for new buttons
            if (typeof componentHandler !== 'undefined') {
                componentHandler.upgradeAllRegistered();
            }
        }
    },

    // Get restaurants by region
    getRestaurantsByRegion(region) {
        return this.restaurants.filter(restaurant =>
            restaurant.region === region && restaurant.acceptsVoucher
        );
    },

    // Get restaurants by type
    getRestaurantsByType(type) {
        return this.restaurants.filter(restaurant =>
            restaurant.type === type && restaurant.acceptsVoucher
        );
    },

    // Get restaurant statistics
    getStatistics() {
        const stats = {
            total: this.restaurants.length,
            byRegion: {},
            byType: {},
            averageRating: 0
        };

        this.restaurants.forEach(restaurant => {
            // Count by region
            stats.byRegion[restaurant.region] = (stats.byRegion[restaurant.region] || 0) + 1;

            // Count by type
            stats.byType[restaurant.type] = (stats.byType[restaurant.type] || 0) + 1;

            // Sum ratings
            stats.averageRating += restaurant.rating || 0;
        });

        // Calculate average rating
        stats.averageRating = stats.total > 0 ? (stats.averageRating / stats.total).toFixed(1) : 0;

        return stats;
    },

    // Search restaurants
    searchRestaurants(query) {
        if (!query) {
            this.filteredRestaurants = [...this.restaurants];
            return this.filteredRestaurants;
        }

        const searchTerm = query.toLowerCase();
        this.filteredRestaurants = this.restaurants.filter(restaurant =>
            restaurant.name.toLowerCase().includes(searchTerm) ||
            restaurant.type.toLowerCase().includes(searchTerm) ||
            restaurant.region.toLowerCase().includes(searchTerm) ||
            restaurant.description.toLowerCase().includes(searchTerm) ||
            restaurant.address.toLowerCase().includes(searchTerm)
        );

        return this.filteredRestaurants;
    }
};

// Export for use in other modules
window.RestaurantModule = RestaurantModule;