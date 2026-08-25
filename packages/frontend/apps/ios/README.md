# iOS

AFFiNE iOS app.

## Build

- `yarn install`
- `BUILD_TYPE=canary PUBLIC_PATH="/" yarn affine @omnigraph/ios build`
- `yarn affine @omnigraph/ios cap sync`
- `yarn affine @omnigraph/ios cap open ios`

## Live Reload

> Capacitor doc: https://capacitorjs.com/docs/guides/live-reload#using-with-framework-clis

- `yarn install`
- `yarn dev`
  - select `ios` for the "Distribution" option
- `yarn affine @omnigraph/ios sync:dev`
- `yarn affine @omnigraph/ios cap open ios`
