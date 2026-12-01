import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/channels"
      about={<><p>Channels lets the same agent answer in Slack or Microsoft Teams. Intelligence holds the platform credentials and receives the message events. A long-running Channels SDK process you run executes the agent over AG-UI and sends native replies (Block Kit / Adaptive Cards) back through Intelligence. The framework-specific setup lives under the <code>/slack</code> guides, outside this doc tree.</p></>}
      premium={<>Needs a Slack or Teams workspace and managed channels on the Intelligence plan. This project&apos;s entitlement reports <code>managed_channels.max_channels: 0</code>, so no channel can be created. Not testable locally.</>}
      discrepancies={[
        <>The page embeds an interactive <code>ChannelsIntegrationPicker</code> with no code. The guides it links to (<code>/slack/*</code>) sit outside <code>/claude-sdk-typescript</code>. The <code>@copilotkit/channels-*</code> packages are present in node_modules but not exercised.</>,
      ]}
    />
  );
}
