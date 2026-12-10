// Зарежда .env при локална работа; в Docker променливите идват отвън.
try {
  process.loadEnvFile(".env");
} catch {
  /* няма .env — ползваме средата */
}
