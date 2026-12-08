/**
 * Page id -> action. Pages not listed run the standard prompt-and-reply take.
 * Claude Agent SDK (TypeScript) + React (CLT). Only working pages are filmed; a take that fails is not delivered.
 */
import { type ActionContext, type PageActionHandler, type PageRecordConfig } from '../core/types';
import { runStandardAction } from '../core/actions';
import { type Page } from 'playwright';

import { waitForPageReady } from '../core/page-ready';
import {
  runChatControlsAction, // ADDED
  runHeadlessThreadsAction,
  runHeadlessUiAction, // ADDED
  runKeyboardSendAction,
  runOpenGenUiAction,
  runPromptOrError,
  runThreadsDrawerAction,
} from './clt.actions';

/** Keys are page ids from `config/pages.config.ts`. Doctor flags any orphans. */
export const ACTION_MAP: Record<string, PageActionHandler> = {
  // Generative UI pages answer with a surface (often no assistant text): the keyboard take's surface-as-reply check.
  'generative-ui-components': runKeyboardSendAction,
  'generative-ui-components-surfaces': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-catalogs': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-standard-catalog': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-state-and-actions': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-theming': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-transports': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-markdown-mode': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-components-from-a2ui': runKeyboardSendAction, // ADDED (2026-12-08)
  'generative-ui-a2ui': runKeyboardSendAction,
  'generative-ui-json-render': runKeyboardSendAction,
  'generative-ui-hashbrown': runKeyboardSendAction,
  'generative-ui-mcp-apps': runPromptOrError,
  'generative-ui-tool-based': runPromptOrError,
  'generative-ui-open-generative-ui': runOpenGenUiAction,
  'custom-look-and-feel-headless-ui': runHeadlessUiAction, // CHANGED: composer is an <input>
  'prebuilt-components-chat-controls': runChatControlsAction, // ADDED: open the controlled sidebar first
  // Slot markers' copy badges are <button>s labelled "...SendButton"; the shared chatSubmit selector would click them.
  'custom-look-and-feel-slots': runKeyboardSendAction,
  'prebuilt-components-copilot-threads-drawer': runThreadsDrawerAction,
  'headless-threads': runHeadlessThreadsAction,
};

export async function executePageAction(
  page: Page,
  config: PageRecordConfig,
  rootPath: string,
  ctx: ActionContext,
): Promise<void> {
  if (!config.docOnly) await waitForPageReady(page, { label: config.id });

  const handler = ACTION_MAP[config.id] ?? runStandardAction;
  await handler(page, config, rootPath, ctx);
}
