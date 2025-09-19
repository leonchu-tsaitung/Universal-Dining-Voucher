# Universal Dining Voucher - Demo Website

This is a mobile-first static demo website showcasing a universal, cross-restaurant dining voucher system. The project was built to demonstrate a complete user flow from viewing a voucher to its final redemption.

This project was developed iteratively through a series of sprints, resulting in a feature-rich demonstration application.

## Features

*   **Member Center Home Page:** A mock-up of a third-party member center that embeds the voucher component in an `<iframe>`.
*   **Voucher Detail Page:** Displays the voucher's terms and conditions and a comprehensive list of applicable restaurants.
*   **Advanced Restaurant Filtering:** Users can filter the list of 20+ restaurants by region and cuisine type.
*   **Restaurant Search:** Users can search for specific restaurants by name.
*   **Interactive Map View:** A map, powered by Leaflet.js, that displays markers for the filtered restaurants.
*   **Full Redemption Flow:**
    *   A simulated QR code/manual code entry page to identify the restaurant.
    *   A redemption page that generates a unique barcode (using JsBarcode) for the staff to scan.
    *   A confirmation and success screen.
*   **Responsive Design:** The layout is optimized for a mobile-first experience but is also functional on desktop.

## How to Run

This is a purely static website with no build process required.

1.  Clone or download the repository.
2.  Open the `src/index.html` file in your web browser.

That's it! The application will run directly from the local file system.

## Tech Stack

*   **Core:** Vanilla JavaScript (ES6+), HTML5, CSS3
*   **UI Framework:** Material Design Lite (MDL)
*   **Map Library:** Leaflet.js
*   **Barcode Generation:** JsBarcode
