import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/analytics"
      about={<><p>Product Analytics is a dashboard inside the Intelligence web app. It builds Activity, Reliability, Tokens and Memory tabs from the runtime events every run already produces, with nothing extra to instrument. Runs through this harness&apos;s Intelligence runtime (<code>/api/copilotkit-intelligence</code>) count toward it, and each one carries a stable user id from <code>identifyUser</code>, which drives <b>Active users</b>.</p></>}
      premium={<>Dashboard only: the doc says the charts are not exported and gives no API, so this app cannot read the metrics back. Developer has a limited trial and full analytics is Enterprise. To check, open the project in the web app and select <b>Product Analytics</b> after sending a few messages on the Quickstart demo.</>}
      samples={[
        { filename: "values.yaml (self-hosted only)", language: "yaml", code: "analytics:\n  enabled: true\n  database:\n    # A Secret that holds the TimescaleDB URL. Use sslmode=verify-full.\n    existingSecret: intelligence-analytics-db\n    secretKeys:\n      url: timescale-url\n  migrations:\n    enabled: true\n    # A schema-owner credential. Do not reuse the runtime credential.\n    existingSecret: intelligence-analytics-db-owner" },
      ]}
      related={[{"href": "/intelligence/quickstart", "label": "Quickstart (generates runs)"}]}
    />
  );
}
