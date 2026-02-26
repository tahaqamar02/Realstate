function printSection(title) {
  console.log(`\n=== ${title} ===`);
}

function printItem(index, text) {
  console.log(`${index}. ${text}`);
}

function main() {
  console.log("Incident Triage Checklist (Taha.pk Web)");
  console.log(`Generated at: ${new Date().toISOString()}`);

  printSection("Severity and Ownership");
  printItem(1, "Classify severity (SEV-1/SEV-2/SEV-3) based on customer impact.");
  printItem(2, "Assign an incident owner and communication owner.");
  printItem(3, "Open incident issue using .github/ISSUE_TEMPLATE/incident_report.yml.");

  printSection("Immediate Verification");
  printItem(1, "Check liveness: GET /api/live");
  printItem(2, "Check readiness: GET /api/health");
  printItem(3, "Run startup probe if needed: npm run start:auto:verify");
  printItem(4, "Review latest CI result: Ops Quality Gate / Lint Build Ops SLO");

  printSection("Evidence Collection");
  printItem(1, "Collect request IDs, route names, status codes, and timestamps.");
  printItem(2, "Summarize logs: npm run logs:sample -- --file <runtime-log>");
  printItem(3, "Trace suspect route: npm run logs:sample -- --file <runtime-log> --route <route>");
  printItem(4, "Run SLO gate: npm run logs:slo -- --file <runtime-log>");
  printItem(5, "Inspect cache contention/circuit events: npm run logs:cache -- --file <runtime-log>");
  printItem(6, "Run cache SLO gate: npm run logs:cache:slo -- --file <runtime-log>");

  printSection("Mitigation and Rollback");
  printItem(1, "Apply immediate mitigation (disable feature, reduce traffic, or rollback).");
  printItem(2, "If rollback needed, deploy last known good commit/artifact.");
  printItem(3, "After mitigation, re-run /api/live, /api/health, and logs:slo checks.");

  printSection("Communication");
  printItem(1, "Post status updates at fixed intervals (or per runbook)." );
  printItem(2, "Share current impact, mitigation progress, and next checkpoint." );

  printSection("Post-Incident");
  printItem(1, "Complete .github/POSTMORTEM_TEMPLATE.md.");
  printItem(2, "Create remediation tasks with owners and due dates.");
  printItem(3, "Confirm SLO/alerts updated to prevent recurrence.");

  console.log("\nTip: keep all evidence in one incident thread with requestId references.");
}

main();
