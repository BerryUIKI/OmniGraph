import { registerAIEditorEffects } from '@omnigraph/core/blocksuite/ai/effects/editor';
import { editorEffects } from '@omnigraph/core/blocksuite/editors';

import { registerTemplates } from './register-templates';

editorEffects();
registerAIEditorEffects();
registerTemplates();

export * from './blocksuite-editor';
