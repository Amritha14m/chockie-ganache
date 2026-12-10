# Chockie Ganache — cPanel Deployment Guide

## 1. Build the Production Bundle
From the project root (`e:\Chockieganache`):
```bash
npm install
npm run build
```
This generates the production-ready `dist/` folder containing:
- Compiled React + Tailwind CSS bundle (`dist/assets/`)
- All product images and logo (`dist/images/`, `dist/logo/`)
- React Router SPA `.htaccess` (`dist/.htaccess`)
- PHP form endpoints (`dist/api/contact.php`, `dist/api/newsletter.php`)

## 2. Upload to cPanel
1. Log in to **cPanel** → open **File Manager**.
2. Navigate to `public_html` (or your addon domain directory).
3. Compress the **contents** of `dist/` into a `.zip` file, upload it to `public_html`, and click **Extract**.
4. Confirm `.htaccess` is visible in `public_html` (enable **Show Hidden Files (dotfiles)** in File Manager Settings if needed).

## 3. Configure Contact Form Recipient (Optional)
Open `public_html/api/contact.php` and update `$RECIPIENT_EMAIL` if you want enquiries sent to a different mailbox.

## 4. Add Hero Banner Video (Optional)
Upload your `.mp4` banner video to `public_html/video/hero-banner.mp4`. If omitted, the homepage hero automatically displays the curated chocolate photography slideshow.

## 5. Verify After Deployment
- Test direct navigation and page refreshes on `/shop`, `/cakes`, `/chocolates`, `/brownies`, `/product/cake-dark-ganache`, `/cart`, `/about`, and `/contact`.
- Test both floating buttons: WhatsApp (bottom-left) and Virtual Assistant (bottom-right).
- Test adding items to Cart, refreshing the page, and clicking **Proceed to WhatsApp Order**.
- Verify `Powered by Grexotix` in the footer links to `https://grexotix.com/`.
