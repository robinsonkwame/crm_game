module.exports = {
    "env": {
        "browser": true,
        "es2021": true
    },
    "extends": "eslint:recommended",
    "parserOptions": {
        "ecmaVersion": "latest",
        "sourceType": "module"
    },
    "globals": {
        "Zdog": "readonly",
        "rough": "readonly",
        "formatCurrency": "writable",
        "formatPercentage": "writable", 
        "formatTime": "writable",
        "CUSTOMER_TYPES": "writable",
        "Customer": "writable",
        "POWER_UPS": "writable",
        "PowerUpManager": "writable",
        "CRMGame": "writable"
    },
    "rules": {
        "indent": ["error", 4],
        "linebreak-style": ["error", "unix"],
        "quotes": ["error", "single"],
        "semi": ["error", "always"],
        "no-unused-vars": "warn",
        "no-console": "off"
    }
};