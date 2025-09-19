// Completion Page Logic
document.addEventListener('DOMContentLoaded', () => {
    const homeBtn = document.getElementById('homeBtn');

    homeBtn.addEventListener('click', () => {
        // Clear session storage to reset the flow
        sessionStorage.removeItem('selectedVoucher');
        sessionStorage.removeItem('selectedRestaurant');

        console.log('Returning to home page.');
        window.location.href = '../index.html';
    });
});
