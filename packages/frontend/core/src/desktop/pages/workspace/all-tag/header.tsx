import { ExplorerNavigation } from '@omnigraph/core/components/explorer/header/navigation';
import { Header } from '@omnigraph/core/components/pure/header';

export const AllTagHeader = () => {
  return <Header left={<ExplorerNavigation active={'tags'} />} />;
};
