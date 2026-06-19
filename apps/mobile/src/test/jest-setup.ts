import type { ReactNode } from "react";

declare global {
  interface GlobalThis {
    IS_REACT_ACT_ENVIRONMENT?: boolean;
  }
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@maplibre/maplibre-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");

  const Map = React.forwardRef<
    unknown,
    {
      readonly accessibilityLabel?: string | undefined;
      readonly children?: ReactNode | undefined;
      readonly testID?: string | undefined;
    }
  >(({ accessibilityLabel, children, testID }, ref) => {
    void ref;
    return React.createElement(View, { accessibilityLabel, testID }, children);
  });
  const Camera = React.forwardRef<unknown>((props, ref) => {
    void props;
    void ref;
    return null;
  });
  const GeoJSONSource = ({ children }: { readonly children?: ReactNode | undefined }) =>
    React.createElement(View, null, children);
  const Layer = () => null;

  return {
    Camera,
    GeoJSONSource,
    Layer,
    Map,
  };
});

export {};
