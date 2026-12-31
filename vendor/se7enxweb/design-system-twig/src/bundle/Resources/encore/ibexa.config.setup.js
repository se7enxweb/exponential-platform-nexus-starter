/**
 * @copyright Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * @license GNU General Public License v2.0 (or any later version)
 */
const path = require('path');

module.exports = (Encore) => {
    Encore.addAliases({ '@ibexa-design-system': path.resolve(__dirname, '../../../..') });
};
