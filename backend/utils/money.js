
const MAX_AMOUNT_PAISE = 1_000_000_000;

const isValidPaise = (amount, minimum = 1) => {
    return (
        Number.isSafeInteger(amount) &&
        amount >= minimum &&
        amount <= MAX_AMOUNT_PAISE
    );
};

const moneyField = (minimum = 1) => {
    return {
        type: Number,
        required: true,
        min: minimum,
        max: MAX_AMOUNT_PAISE,

        validate: {
            validator: Number.isSafeInteger,
            message: "Amount must be an integer in paise."
        }
    };
};

module.exports = {
    MAX_AMOUNT_PAISE,
    isValidPaise,
    moneyField
};
