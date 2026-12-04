const headers = { accept: "application/json", "user-agent": "FleaMarketPrototype/1.0" };
for (const url of [
  "https://api.tarkov-stammtisch.de/api/items?limit=2&offset=0&lang=en",
  "https://api.tarkov-stammtisch.de/api/fleaprice/items?game=eft&limit=2&offset=0"
]) {
  const response = await fetch(url, { headers });
  const payload = await response.json();
  console.log("URL", url, "STATUS", response.status);
  console.log("SAMPLE", JSON.stringify(payload.data?.[0] || payload).slice(0, 6000));
}
throw new Error("Probe only");
