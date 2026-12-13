// Optional speed-up & 10-second Emergency Maintenance Kill-Switch.
(function () {
  if (typeof SITE_CONFIG === "undefined") return;
  SITE_CONFIG.apiCache = { url: "https://class12-api-cache.merchantadnan052.workers.dev/" };

  // Emergency Pause Switch (works even if Cloudflare Workers / DO hit a quota wall):
  // Flip paymentsPaused to true directly on GitHub to hide the UPI QR & ID immediately.
  SITE_CONFIG.maintenance = {
    paymentsPaused: false,
    message: ""
  };
})();
