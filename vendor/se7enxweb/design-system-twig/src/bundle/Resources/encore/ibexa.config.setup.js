const path = require('path');

module.exports = (Encore) => {
    Encore.addAliases({
        '@ibexa-design-system': path.resolve('./vendor/se7enxweb/design-system-twig'),
    });
};
