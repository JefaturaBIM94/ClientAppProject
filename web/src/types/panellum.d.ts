declare module "pannellum" {
  interface PannellumViewer {
    destroy?: () => void;
    resize?: () => void;
  }

  interface ViewerOptions {
    type: "equirectangular";
    panorama: string;
    autoLoad?: boolean;
    showControls?: boolean;
    compass?: boolean;
    hfov?: number;
    minHfov?: number;
    maxHfov?: number;
  }

  const pannellum: {
    viewer: (container: HTMLElement, options: ViewerOptions) => PannellumViewer;
  };

  export default pannellum;
}
