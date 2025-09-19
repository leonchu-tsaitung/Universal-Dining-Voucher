// Redeem Page Logic
document.addEventListener('DOMContentLoaded', () => {
    // Retrieve data from session storage
    const voucher = JSON.parse(sessionStorage.getItem('selectedVoucher'));
    const restaurant = JSON.parse(sessionStorage.getItem('selectedRestaurant'));

    if (!voucher || !restaurant) {
        alert('錯誤：缺少必要的優惠券或餐廳資訊，將返回首頁。');
        window.location.href = '../index.html';
        return;
    }

    // Populate page with data
    document.getElementById('restaurantName').textContent = restaurant.name;
    document.getElementById('voucherValue').textContent = `${voucher.currency}${voucher.value}`;
    document.getElementById('voucherName').textContent = voucher.name;

    // Generate a unique barcode value
    const barcodeValue = `V-${voucher.id}-R-${restaurant.id}-${Date.now()}`;

    // Generate barcode
    try {
        JsBarcode("#barcode", barcodeValue, {
            format: "CODE128",
            lineColor: "#000",
            width: 2,
            height: 80,
            displayValue: true,
            fontOptions: "bold",
            fontSize: 16
        });
    } catch (e) {
        console.error("JsBarcode error:", e);
        document.getElementById('barcode').outerHTML = '<p class="error-message">無法產生條碼</p>';
    }


    // Handle redeem button click
    const redeemBtn = document.getElementById('redeemBtn');
    redeemBtn.addEventListener('click', () => {
        const confirmation = confirm(
            '【店員專用】\n\n請確認此操作由店員執行。\n\n按下「確定」後，此優惠券將被核銷。'
        );

        if (confirmation) {
            console.log('Voucher redeemed.');
            // In a real app, you would now update the voucher status on a server.
            // For this demo, we'll just navigate to the completion page.
            window.location.href = 'complete.html';
        }
    });
});
