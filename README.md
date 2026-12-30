# Interior BOQ & Estimation Calculator

A small, dependency-free, browser-based estimating tool for interior designers, contractors, students and small businesses. Created by Prachi Interior as a new public project on 30 December 2026.

## Start

Download the repository ZIP, extract it, and open `index.html` in a modern browser. Keep `calculator.js` beside it. No server, login, installation, API key, or paid service is needed. Nothing is sent or stored automatically. Refreshing resets the estimate.

- Manual quantity, rectangular area (length × width × count), or running length (length × count).
- Material and labour rates per unit in INR.
- Material wastage only; labour uses installed quantity.
- Overall discount and optional user-entered GST; CSV export and print.
- Fictional examples, not verified market rates or quotations.

## Calculation

The calculator rounds material and labour line totals separately to integer paise. It sums these, subtracts the percentage discount, then calculates percentage tax on the discounted amount, rounding to paise. Dimensions must match their selected unit. It does not automatically convert feet/metres, apply product-specific HSN/GST classifications, or account for step geometry, openings, transport, overheads, or separate tax treatments. Enter any applicable charges explicitly as items; confirm measurements and legal tax treatment independently. The calculator is informational, not a signed BOQ or tax invoice.

## Tests

With Node.js 18 or later: `node --test calculator.test.js`. No dependencies are required. These tests verify calculation logic and CSV escaping, not statutory compliance.

## Contributing

Report reproducible issues or suggest improvements using GitHub Issues. Include fictional test inputs only; never include customer contact details, private quotations, credentials, or supplier invoices. Pull requests should include tests of any formula changes.

## License

MIT. See LICENSE. No business/customer data is included. This is an early-stage project; no third-party usage or adoption is claimed.
