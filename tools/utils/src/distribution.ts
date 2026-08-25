import { PackageList, type PackageName } from './yarn';

export const PackageToDistribution = new Map<
  PackageName,
  BUILD_CONFIG_TYPE['distribution']
>([
  ['@omnigraph/admin', 'admin'],
  ['@omnigraph/web', 'web'],
  ['@omnigraph/electron-renderer', 'desktop'],
  ['@omnigraph/electron', 'desktop'],
  ['@omnigraph/mobile', 'mobile'],
  ['@omnigraph/ios', 'ios'],
  ['@omnigraph/android', 'android'],
]);

export const AliasToPackage = new Map<string, PackageName>([
  ['admin', '@omnigraph/admin'],
  ['web', '@omnigraph/web'],
  ['electron', '@omnigraph/electron'],
  ['desktop', '@omnigraph/electron-renderer'],
  ['renderer', '@omnigraph/electron-renderer'],
  ['mobile', '@omnigraph/mobile'],
  ['ios', '@omnigraph/ios'],
  ['android', '@omnigraph/android'],
  ['server', '@omnigraph/server'],
  ['gql', '@omnigraph/graphql'],
  ...PackageList.map(
    pkg => [pkg.name.split('/').pop()!, pkg.name] as [string, PackageName]
  ),
]);
