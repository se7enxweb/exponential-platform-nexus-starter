/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
const path = require('path');

const entries = path.resolve(__dirname, '../public/ts/entries');

module.exports = (Encore) => {
    Encore.addEntry('ibexa-design-system-accordion-js', [path.join(entries, 'accordion.ts')]);
    Encore.addEntry('ibexa-design-system-expander-js', [path.join(entries, 'expander.ts')]);
};
