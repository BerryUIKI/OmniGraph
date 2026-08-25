import { IconButton } from '@omnigraph/component';
import { EditorService } from '@omnigraph/core/modules/editor';
import { PresentationIcon } from '@blocksuite/icons/rc';
import { useService } from '@omnigraph/infra';

export const DetailPageHeaderPresentButton = () => {
  const editorService = useService(EditorService);

  return (
    <IconButton
      style={{ flexShrink: 0 }}
      size="24"
      onClick={() => editorService.editor.togglePresentation()}
    >
      <PresentationIcon />
    </IconButton>
  );
};
