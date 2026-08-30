# Aosis Electronics — Store Website

A complete electronics store built with HTML5, CSS3 and vanilla JavaScript.
No frameworks, no Bootstrap, no jQuery.

## Files

| File | Content |
|------|---------|
| `index.html` | Structure of the whole site (semantic tags) |
| `style.css` | Reset, variables, layout, dark mode, media queries |
| `script.js` | Products, cart, login, filters, timer, forms |
| `README.md` | This file |

## How to run

Open `index.html` in the browser. Nothing to install.

## Demo account

```
Email:    admin@gmail.com
Password: 123456
```

You can also create your own account from the **Sign up** tab.
Accounts are saved in `localStorage`, so they stay after refresh.

## Features

- Responsive navbar with a mobile menu
- Hero section with a featured product card
- 4 service cards
- 6 categories: all, laptops, phones, accessories, gaming, audio
- 12 products drawn from a JavaScript array (not written in HTML)
- Live search by product name
- Sort by price (low/high) and by name (A–Z)
- Product details modal
- Cart sidebar: add, `+` / `−` quantity, remove, total, clear
- Add to cart and checkout only work after login
- Sign up, login, logout with validation
- Deals section with a countdown timer (days / hours / minutes / seconds)
- About section with stats, 3 customer reviews
- Contact form and newsletter form with validation
- Dark mode (saved in `localStorage`)
- Responsive at 1024px and 768px

## JavaScript used

`"use strict"`, array of objects, `forEach()`, `map()`, `filter()`, `find()`,
`some()`, `sort()`, `localeCompare()`, `push()`, `localStorage`,
`JSON.stringify()`, `JSON.parse()`, `setInterval()`, `setTimeout()`, `Date()`,
`Math.floor()`, `trim()`, `toLowerCase()`, `indexOf()`, `classList.add()`,
`classList.remove()`, `classList.toggle()`, `classList.contains()`,
`addEventListener()`, `preventDefault()`, `if / else`, functions.

## Bonus included

- Dark mode saved in `localStorage`
- Clear cart button
- Discount percentage badge on every product card
- Wishlist (heart) button
- Smooth animations and hover effects
- Extra category (audio) and 12 products instead of 8

## Notes

To reset everything (accounts, cart, wishlist, theme), open the browser console
and run:

```js
localStorage.clear();
```
