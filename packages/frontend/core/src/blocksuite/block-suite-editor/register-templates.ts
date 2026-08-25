import { builtInTemplates as builtInEdgelessTemplates } from '@omnigraph/templates/edgeless';
import { builtInTemplates as builtInStickersTemplates } from '@omnigraph/templates/stickers';
import {
  EdgelessTemplatePanel,
  type TemplateManager,
} from '@blocksuite/affine/gfx/template';

export function registerTemplates() {
  EdgelessTemplatePanel.templates.extend(
    builtInStickersTemplates as TemplateManager
  );
  EdgelessTemplatePanel.templates.extend(
    builtInEdgelessTemplates as TemplateManager
  );
}
