import { ReferencePage } from "@/components/intelligence/reference-page";

export default function Page() {
  return (
    <ReferencePage
      path="/intelligence/self-hosting-ecs"
      about={<><p>Deploying Intelligence into your AWS account on ECS/Fargate from the CopilotKit bundle: you prepare a KMS key, Secrets Manager secrets (including a base64 <code>bootstrap.json</code> that maps IdP claims to organizations) and networking, then deploy, verify and operate the stack.</p></>}
      premium={<>Needs a self-hosted license and an AWS account. Not testable locally.</>}
      samples={[
        { filename: "bootstrap.json", language: "json", code: "{\n  \"organizations\": [\n    {\n      \"slug\": \"my-organization\",\n      \"name\": \"My Organization\",\n      \"mappings\": [\n        {\n          \"role\": \"org_member\",\n          \"claimName\": \"groups\",\n          \"claimValue\": \"intelligence-users\"\n        }\n      ]\n    }\n  ],\n  \"platformAdminMappings\": [],\n  \"emergencyPlatformAdminGrants\": []\n}" },
        { filename: "Terminal", language: "bash", code: "base64 < bootstrap.json | tr -d '\\n' > bootstrap.b64" },
      ]}
    />
  );
}
