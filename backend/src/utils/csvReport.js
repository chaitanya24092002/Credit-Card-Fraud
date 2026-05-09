export const buildFraudCSV = (transactions = []) => {
  const headers = [
    "Card Holder",
    "Masked Card",
    "Amount",
    "Location",
    "Device Type",
    "Transaction Type",
    "Fraud Probability",
    "Created At"
  ];

  const rows = transactions.map((tx) => {
    const maskedCard = `**** **** **** ${String(tx.cardNumber).slice(-4)}`;
    return [
      tx.cardHolderName,
      maskedCard,
      tx.amount,
      tx.location,
      tx.deviceType,
      tx.transactionType,
      tx.fraudProbability,
      new Date(tx.createdAt).toISOString()
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\n");
};
