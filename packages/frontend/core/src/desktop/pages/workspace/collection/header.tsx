import { FlexWrapper } from '@omnigraph/component';
import { ExplorerDisplayMenuButton } from '@omnigraph/core/components/explorer/display-menu';
import { ViewToggle } from '@omnigraph/core/components/explorer/display-menu/view-toggle';
import { ExplorerNavigation } from '@omnigraph/core/components/explorer/header/navigation';
import type { ExplorerDisplayPreference } from '@omnigraph/core/components/explorer/types';
import { Header } from '@omnigraph/core/components/pure/header';

export const CollectionDetailHeader = ({
  displayPreference,
  onDisplayPreferenceChange,
}: {
  displayPreference: ExplorerDisplayPreference;
  onDisplayPreferenceChange: (
    displayPreference: ExplorerDisplayPreference
  ) => void;
}) => {
  return (
    <Header
      right={
        <FlexWrapper gap={16}>
          <ViewToggle
            view={displayPreference.view ?? 'list'}
            onViewChange={view => {
              onDisplayPreferenceChange({ ...displayPreference, view });
            }}
          />
          <ExplorerDisplayMenuButton
            displayPreference={displayPreference}
            onDisplayPreferenceChange={onDisplayPreferenceChange}
          />
        </FlexWrapper>
      }
      left={<ExplorerNavigation active="collections" />}
    />
  );
};
