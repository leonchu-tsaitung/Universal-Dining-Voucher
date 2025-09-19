// Use Voucher Page Logic
document.addEventListener('DOMContentLoaded', () => {
    const confirmCodeBtn = document.getElementById('confirmCodeBtn');
    const redemptionCodeInput = document.getElementById('redemptionCode');
    const errorMessage = document.getElementById('errorMessage');
    const video = document.getElementById('cameraStream');
    const cameraStatus = document.getElementById('cameraStatus');

    let localStream = null;

    // --- Data ---
    const allRestaurants = [
        { "id": "rest_001", "name": "美味小館", "type": "中式料理", "region": "台北市", "address": "台北市大安區復興南路一段123號", "phone": "02-2345-6789", "coordinates": { "lat": 25.0330, "lng": 121.5654 }, "rating": 4.5, "priceRange": "$$", "openHours": "11:00-22:00", "acceptsVoucher": true, "description": "道地中式料理，招牌紅燒肉必點" },
        { "id": "rest_002", "name": "義大利廚房", "type": "西式料理", "region": "台北市", "address": "台北市信義區忠孝東路五段68號", "phone": "02-2765-4321", "coordinates": { "lat": 25.0401, "lng": 121.5666 }, "rating": 4.2, "priceRange": "$$$", "openHours": "17:00-23:00", "acceptsVoucher": true, "description": "正宗義式料理，手工義大利麵與薄餅" },
        { "id": "rest_003", "name": "日式拉麵屋", "type": "日式料理", "region": "台北市", "address": "台北市中山區民生東路二段345號", "phone": "02-2567-8901", "coordinates": { "lat": 25.0569, "lng": 121.5344 }, "rating": 4.3, "priceRange": "$$", "openHours": "11:30-21:30", "acceptsVoucher": true, "description": "濃郁豚骨拉麵，湯頭熬煮12小時" },
        { "id": "rest_004", "name": "韓式烤肉", "type": "韓式料理", "region": "新北市", "address": "新北市板橋區文化路一段567號", "phone": "02-2890-1234", "coordinates": { "lat": 25.0118, "lng": 121.4627 }, "rating": 4.1, "priceRange": "$$", "openHours": "16:00-24:00", "acceptsVoucher": true, "description": "韓式烤肉專門店，無限量小菜供應" },
        { "id": "rest_005", "name": "咖啡廳與輕食", "type": "咖啡廳", "region": "台北市", "address": "台北市大同區重慶北路三段78號", "phone": "02-2598-7654", "coordinates": { "lat": 25.0735, "lng": 121.5156 }, "rating": 4.4, "priceRange": "$", "openHours": "08:00-22:00", "acceptsVoucher": true, "description": "精品咖啡與手作甜點的溫馨空間" },
        { "id": "rest_006", "name": "泰式料理屋", "type": "泰式料理", "region": "台北市", "address": "台北市松山區南京東路四段156號", "phone": "02-2546-7890", "coordinates": { "lat": 25.0518, "lng": 121.5505 }, "rating": 4.0, "priceRange": "$$", "openHours": "11:00-21:30", "acceptsVoucher": true, "description": "道地泰式風味，椰汁咖哩與酸辣湯" },
        { "id": "rest_007", "name": "港式茶餐廳", "type": "港式料理", "region": "台北市", "address": "台北市萬華區西門町成都路87號", "phone": "02-2371-5678", "coordinates": { "lat": 25.0420, "lng": 121.5087 }, "rating": 4.2, "priceRange": "$$", "openHours": "07:00-23:00", "acceptsVoucher": true, "description": "港式茶餐廳，港式奶茶與點心" },
        { "id": "rest_008", "name": "法式小酒館", "type": "西式料理", "region": "台北市", "address": "台北市中正區羅斯福路三段45號", "phone": "02-2369-4567", "coordinates": { "lat": 25.0173, "lng": 121.5278 }, "rating": 4.6, "priceRange": "$$$", "openHours": "18:00-24:00", "acceptsVoucher": true, "description": "法式精緻料理，紅酒與起司專門" },
        { "id": "rest_009", "name": "印度料理", "type": "印度料理", "region": "新北市", "address": "新北市永和區中山路一段234號", "phone": "02-2923-1234", "coordinates": { "lat": 25.0173, "lng": 121.5154 }, "rating": 3.9, "priceRange": "$$", "openHours": "11:30-22:00", "acceptsVoucher": true, "description": "道地印度咖哩與烤餅，香料豐富" },
        { "id": "rest_010", "name": "美式漢堡店", "type": "美式料理", "region": "台北市", "address": "台北市士林區文林路102號", "phone": "02-2881-9876", "coordinates": { "lat": 25.0874, "lng": 121.5240 }, "rating": 4.1, "priceRange": "$$", "openHours": "11:00-23:00", "acceptsVoucher": true, "description": "美式漢堡與薯條，現做牛肉漢堡" },
        { "id": "rest_011", "name": "素食健康餐", "type": "素食料理", "region": "台北市", "address": "台北市內湖區成功路四段188號", "phone": "02-2790-3456", "coordinates": { "lat": 25.0847, "lng": 121.5773 }, "rating": 4.3, "priceRange": "$", "openHours": "08:00-20:00", "acceptsVoucher": true, "description": "健康素食料理，有機蔬菜與養生湯品" },
        { "id": "rest_012", "name": "燒烤居酒屋", "type": "日式料理", "region": "新北市", "address": "新北市中和區景平路45號", "phone": "02-2942-7890", "coordinates": { "lat": 24.9951, "lng": 121.4962 }, "rating": 4.4, "priceRange": "$$", "openHours": "17:30-01:00", "acceptsVoucher": true, "description": "日式居酒屋，燒烤與清酒的完美組合" },
        { "id": "rest_013", "name": "熱炒海鮮", "type": "台式料理", "region": "基隆市", "address": "基隆市仁愛區愛三路21號", "phone": "02-2428-1234", "coordinates": { "lat": 25.1279, "lng": 121.7445 }, "rating": 4.6, "priceRange": "$$", "openHours": "17:00-02:00", "acceptsVoucher": true, "description": "港邊直送生猛海鮮，三五好友聚餐首選" },
        { "id": "rest_014", "name": "精緻牛排館", "type": "西式料理", "region": "台中市", "address": "台中市西屯區台灣大道三段301號", "phone": "04-2258-5566", "coordinates": { "lat": 24.1632, "lng": 120.6446 }, "rating": 4.7, "priceRange": "$$$$", "openHours": "12:00-15:00, 18:00-22:00", "acceptsVoucher": true, "description": "頂級熟成牛排，專業侍酒師服務" },
        { "id": "rest_015", "name": "越南河粉專賣", "type": "東南亞料理", "region": "新北市", "address": "新北市中和區華新街48號", "phone": "02-2949-1234", "coordinates": { "lat": 24.987, "lng": 121.5168 }, "rating": 4.3, "priceRange": "$", "openHours": "10:00-21:00", "acceptsVoucher": true, "description": "湯頭鮮甜，道地南洋風味" },
        { "id": "rest_016", "name": "老字號牛肉麵", "type": "中式料理", "region": "台北市", "address": "台北市中正區愛國東路105號", "phone": "02-2396-0899", "coordinates": { "lat": 25.032, "lng": 121.525 }, "rating": 4.5, "priceRange": "$$", "openHours": "11:00-21:00", "acceptsVoucher": true, "description": "五十年的傳承，紅燒湯頭濃郁夠味" },
        { "id": "rest_017", "name": "親子主題餐廳", "type": "複合式料理", "region": "桃園市", "address": "桃園市中壢區中央西路二段120號", "phone": "03-427-1234", "coordinates": { "lat": 24.959, "lng": 121.222 }, "rating": 4.0, "priceRange": "$$", "openHours": "11:00-20:00", "acceptsVoucher": true, "description": "附設兒童遊戲區，適合全家大小" },
        { "id": "rest_018", "name": "巷弄甜點", "type": "咖啡廳", "region": "台南市", "address": "台南市中西區國華街三段26號", "phone": "06-221-1234", "coordinates": { "lat": 22.997, "lng": 120.201 }, "rating": 4.8, "priceRange": "$$", "openHours": "13:00-19:00", "acceptsVoucher": true, "description": "每日限量手作法式甜點，晚來吃不到" },
        { "id": "rest_019", "name": "麻辣鴛鴦鍋", "type": "火鍋", "region": "台北市", "address": "台北市大安區光復南路116巷5號", "phone": "02-2776-5566", "coordinates": { "lat": 25.041, "lng": 121.554 }, "rating": 4.4, "priceRange": "$$$", "openHours": "17:00-03:00", "acceptsVoucher": true, "description": "正宗川味麻辣鍋，鴨血豆腐無限續" },
        { "id": "rest_020", "name": "原住民風味餐", "type": "特色料理", "region": "花蓮縣", "address": "花蓮縣花蓮市中山路58號", "phone": "03-833-1234", "coordinates": { "lat": 23.975, "lng": 121.606 }, "rating": 4.7, "priceRange": "$$", "openHours": "11:30-14:00, 17:30-21:00", "acceptsVoucher": true, "description": "品嚐來自山林的原始美味，竹筒飯、烤山豬肉" }
    ];

    // --- Camera Handling ---
    const startCamera = async () => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' } // Prefer rear camera
                });
                localStream = stream;
                video.srcObject = stream;
                cameraStatus.textContent = '將 QR Code 對準掃描框即可';
            } catch (err) {
                console.error("Camera Error:", err);
                if (err.name === 'NotAllowedError') {
                    cameraStatus.textContent = '您已拒絕相機權限';
                } else if (err.name === 'NotFoundError') {
                    cameraStatus.textContent = '找不到可用的相機';
                } else {
                    cameraStatus.textContent = '無法啟動相機';
                }
            }
        } else {
            cameraStatus.textContent = '您的瀏覽器不支援相機功能';
        }
    };

    const stopCamera = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => {
                track.stop();
            });
            console.log('Camera stopped');
        }
    };

    // --- Initialization ---
    const init = () => {
        const selectedVoucher = sessionStorage.getItem('selectedVoucher');
        if (!selectedVoucher) {
            alert('錯誤：缺少必要的優惠券資訊，將返回首頁。');
            window.location.href = '../index.html';
            return;
        }
        setupListeners();
        startCamera();
    };

    // --- Code Handling ---
    const handleConfirm = () => {
        const code = redemptionCodeInput.value.trim().toUpperCase();
        const CODE_TO_RESTAURANT_MAP = {
            'DEMO123': 'rest_001', 'DEMO456': 'rest_002', 'DEMO789': 'rest_003'
        };
        const restaurantId = CODE_TO_RESTAURANT_MAP[code];
        if (restaurantId) {
            const restaurant = allRestaurants.find(r => r.id === restaurantId);
            if (restaurant) {
                errorMessage.textContent = '';
                sessionStorage.setItem('selectedRestaurant', JSON.stringify(restaurant));
                window.location.href = 'redeem.html';
            } else {
                showError(`錯誤：代碼 ${code} 對應的餐廳 (ID: ${restaurantId}) 不存在。`);
            }
        } else {
            showError('無效的核銷代碼，請再試一次。');
        }
    };

    const showError = (message) => {
        errorMessage.textContent = message;
        redemptionCodeInput.parentElement.classList.add('is-invalid');
        setTimeout(() => {
            redemptionCodeInput.parentElement.classList.remove('is-invalid');
        }, 500);
    };

    // --- Event Listeners ---
    const setupListeners = () => {
        confirmCodeBtn.addEventListener('click', handleConfirm);
        redemptionCodeInput.addEventListener('keyup', (event) => {
            if (event.key === 'Enter') handleConfirm();
        });
        // Stop camera when navigating away
        window.addEventListener('beforeunload', stopCamera);
    };

    init();
});