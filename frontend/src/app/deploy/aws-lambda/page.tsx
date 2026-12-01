import { Notes } from "@/components/backend-runtime/notes";
import { CodeBlock, Panel } from "@/components/ui";

const BUFFERED_RUN = `cd frontend
NODE_PATH=../backend/node_modules ../backend/node_modules/.bin/tsx --env-file=.env.local <script invoking buffered-handler.ts>
GET /info → 200 {"version":"1.89.0","agents":{"default":{… "className":"BuiltInAgent" …}}}
POST run → 200, ONE buffered body; events: RUN_STARTED, TEXT_MESSAGE_START, TEXT_MESSAGE_CONTENT, TEXT_MESSAGE_END, RUN_FINISHED
text: buffered pong`;

export default function Page() {
  return (
    <Notes
      path="/deploy/aws-lambda"
      premium={
        <>
          Deploying to AWS (Function URL with <code>InvokeMode: RESPONSE_STREAM</code>, API Gateway REST with{" "}
          <code>responseTransferMode: STREAM</code>, CDK / SAM templates, IAM) is not possible here. The doc&apos;s handler
          code runs locally instead: a Next route emulates the Lambda front door and the managed runtime&apos;s{" "}
          <code>awslambda</code> global, and invokes the doc&apos;s exported <code>handler</code>.
        </>
      }
      what={
        <>
          <p>
            The Function URL handler (payload 2.0 → <code>Request</code> → runtime → <code>Readable.fromWeb</code> into
            the response stream) and the REST variant (payload 1.0 <code>toFetchRequest</code>) both serve a real chat
            (BuiltInAgent <code>openai/gpt-6-luna</code>, as in the doc). The &quot;Streaming check&quot; tab timestamps
            each chunk of a run — the browser equivalent of the doc&apos;s <code>curl -N</code> check.
          </p>
          <p>
            The buffered fallback (<code>serverless-http</code> + Express) was invoked out of process with a fake API
            Gateway v2 event (output below): the whole SSE stream comes back as one body, as the doc warns.
          </p>
        </>
      }
      tryIt={{
        prompts: ["Reply with exactly: lambda ok"],
        expect:
          "Both handler tabs reply. The streaming check reports many chunks spread over the run ('STREAMED progressively') with x-lambda-emulator: function-url.",
        fail: "All chunks within a few ms at the end means something buffered the stream; an HTTP 502 means the handler threw before attaching metadata.",
      }}
      sources={[
        { file: "frontend/src/app/deploy/aws-lambda/lambda/handler.ts" },
        { file: "frontend/src/app/deploy/aws-lambda/lambda/awslambda.d.ts" },
        { file: "frontend/src/app/deploy/aws-lambda/lambda/handler-rest.ts" },
        { file: "frontend/src/app/deploy/aws-lambda/lambda/buffered-handler.ts" },
        { file: "frontend/src/app/deploy/aws-lambda/lambda/aws-lambda-shim.d.ts" },
        { file: "frontend/src/app/api/copilotkit-aws-lambda/[[...slug]]/route.ts" },
        { file: "frontend/src/app/deploy/aws-lambda/demo-chat/page.tsx", region: "doc-frontend" },
      ]}
      discrepancies={[
        <>
          The handlers <code>import type … from &quot;aws-lambda&quot;</code>, but the doc never installs{" "}
          <code>@types/aws-lambda</code> (its install line is only <code>express serverless-http @copilotkit/runtime</code>
          ); without it the handler does not type-check (TS2307). A minimal shim is used here.
        </>,
        <>
          The REST section shows only <code>toFetchRequest</code> and says the Function URL block &quot;works as-is on top
          of this&quot;; the runtime and <code>streamifyResponse</code> parts had to be copied in, and the event type changed
          to <code>APIGatewayProxyEvent</code>.
        </>,
        <>
          <code>Readable.fromWeb(response.body as any)</code> — the doc needs an <code>any</code> cast to bridge the
          DOM and Node stream types.
        </>,
        <>
          <code>serverless-http</code> is not installed in <code>frontend/</code>, so the buffered handler is
          type-checked against a declared module and run with <code>NODE_PATH=../backend/node_modules</code>.
        </>,
      ]}
    >
      <Panel title="Buffered fallback — local invocation (2026-11-20)">
        <CodeBlock code={BUFFERED_RUN} language="bash" />
      </Panel>
    </Notes>
  );
}
