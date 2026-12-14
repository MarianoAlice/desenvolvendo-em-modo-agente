export function isSixteenDigits(card: string) {
  return /^\d{16}$/.test(card);
}

export function cardLast4(card: string) {
  return card.slice(-4);
}

export function gatewayDelayMs(last4: string) {
  const override = process.env.GATEWAY_DELAY_MS;
  if (override && Number.isFinite(Number(override))) {
    return Number(override);
  }
  const slow = last4 === "0003" || last4 === "0004";
  const min = slow ? 30000 : 2000;
  const max = slow ? 40000 : 5000;
  return min + Math.floor(Math.random() * (max - min + 1));
}
