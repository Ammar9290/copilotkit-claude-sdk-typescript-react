import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/captured-data"
      about={<><p>The privacy reference for capture: what each event carries (URLs, titles, element text and attributes, form values, browser-visible headers, bounded body snapshots), which credential fields are redacted in the browser and where redaction stops, the event types, how click and field labels are derived, page-error capture, batching limits, and the exclusion controls (<code>capture</code> flags, <code>ignoreUrls</code>, <code>beforeSend</code>, <code>data-copilotkit-ignore</code>).</p></>}
      samples={[
        { filename: "Controls (from the API reference)", language: "tsx", code: "<CopilotKitProvider\n  runtimeUrl=\"/api/copilotkit\"\n  learning={{\n    capture: { inputs: false },\n    ignoreUrls: [\"https://payments.example.com/\"],\n    onError: ({ code }) => console.warn(\"Trajectory capture:\", code),\n  }}\n>\n  {children}\n</CopilotKitProvider>" },
      ]}
      discrepancies={[
        <>The standalone-collector demo shows real events with these fields, all on localhost. Its <code>data-copilotkit-ignore</code> field should produce no <code>input</code> event, as this page describes (see that route for the result).</>,
      ]}
      related={[{"href": "/intelligence/standalone-collector", "label": "Standalone collector (real events, local sink)"}]}
    />
  );
}
