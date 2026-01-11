const autocannon = require("autocannon");

const runLoadTest = () => {
  const instance = autocannon({
    url: "http://localhost:5000/api/wcag/stats", // Lightweight endpoint
    connections: 50,
    pipelining: 1,
    duration: 10,
    title: "WCAG Stats Load Test",
  });

  autocannon.track(instance, { renderProgressBar: true });

  instance.on("done", (result) => {
    console.log("\nLoad Test Result:");
    console.log(`Requests/sec: ${result.requests.average}`);
    console.log(`Latency (ms): ${result.latency.average}`);
    console.log(`2xx Responses: ${result["2xx"]}`);
    console.log(`Non-2xx Responses: ${result["non2xx"]}`); // Should see some if rate limited
  });
};

const runAuditSubmissionLoadTest = () => {
  console.log(
    "\nRunning Audit Submission Load Test (expecting rate limits)..."
  );
  const instance = autocannon({
    url: "http://localhost:5000/api/audit",
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }), // Mock URL
    connections: 10,
    duration: 10,
    title: "Audit Submission abuse test",
  });

  autocannon.track(instance, { renderProgressBar: true });

  instance.on("done", (result) => {
    console.log("\nAudit Load Test Result:");
    console.log(`Requests/sec: ${result.requests.average}`);
    console.log(`429 Responses (Rate Limited): ${result["4xx"]}`); // Expect many 429s due to strict limit
  });
};

// Check arguments
if (process.argv.includes("--audit")) {
  runAuditSubmissionLoadTest();
} else {
  runLoadTest();
}
