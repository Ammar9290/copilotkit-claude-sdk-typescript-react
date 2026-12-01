import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <div className="space-y-6">
      <RouteHeader path="/multimodal-attachments" />

      <Panel title="What it demonstrates">
        <p className="text-sm text-slate-700 dark:text-slate-300">
          <code>&lt;CopilotChat attachments=…&gt;</code> using the page&apos;s
          configuration: an <code>accept</code> filter, a 10&nbsp;MB{" "}
          <code>maxSize</code>, the base64 <code>onUpload</code> handler,{" "}
          <code>onUploadFailed</code> and <code>onError</code>. The strip above
          the chat shows the content parts of the last user message, so you can
          see the AG-UI shape reach the agent. The Claude adapter turns image
          parts into Anthropic <code>image</code> blocks and PDFs into{" "}
          <code>document</code> blocks. It drops audio and video with a warning.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["(attach a PNG/JPEG) What colour and shape is in the attached image?"]}
            expect='The thumbnail shows in the composer queue. After sending, the strip reads [{"type":"text"},{"type":"image","source":"data","mimeType":"image/png"}] and Claude describes the image correctly. Attaching a .txt file shows an "[invalid-type]" line.'
            fail="A reply saying it cannot see an image means the part never reached the model."
          />
        </div>
      </Panel>

      <Panel title="Implementation">
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/multimodal-attachments/demo-chat/page.tsx" },
            { file: "backend/src/agents/chat-custom.ts" },
          ]}
        />
      </Panel>

      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            The page&apos;s <code>onError</code> sample does not type-check.{" "}
            <code>CopilotChat</code>&apos;s <code>onError</code> is typed as a
            union with the root <code>&lt;div&gt;</code>&apos;s DOM{" "}
            <code>onError</code> (<code>SyntheticEvent</code>), so{" "}
            <code>event.code</code> and <code>event.error</code> fail with TS2339.
            The body is kept and the parameter is annotated <code>any</code>.
          </li>
          <li>
            <code>toast.error</code> in the error-handling sample needs a toast
            library the page never names. Errors are shown inline instead.
          </li>
          <li>
            The modality table says audio and video are &quot;model-dependent&quot;.
            With this adapter they are always dropped:{" "}
            <code>Claude does not accept audio input</code> is logged on the
            agent server. Only JPEG/PNG/GIF/WebP images and PDFs reach Claude.
          </li>
          <li>
            The URL (hosted) <code>onUpload</code> variant needs an{" "}
            <code>/api/upload</code> storage endpoint. It is not wired here.
          </li>
        </ul>
      </Panel>

      <Panel title="Runtime">
        <SourceCode file="frontend/src/app/api/copilotkit/[[...slug]]/route.ts" />
      </Panel>
    </div>
  );
}
