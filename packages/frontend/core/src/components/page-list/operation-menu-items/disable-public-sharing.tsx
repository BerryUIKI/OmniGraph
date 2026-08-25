import type { MenuItemProps } from '@omnigraph/component';
import { MenuItem } from '@omnigraph/component';
import { useI18n } from '@omnigraph/i18n';
import { ShareIcon } from '@blocksuite/icons/rc';

export const DisablePublicSharing = (props: MenuItemProps) => {
  const t = useI18n();
  return (
    <MenuItem type="danger" prefixIcon={<ShareIcon />} {...props}>
      {t['Disable Public Sharing']()}
    </MenuItem>
  );
};
