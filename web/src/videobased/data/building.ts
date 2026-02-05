export type OverlayMetric = {
  title: string;
  value: string;
  note?: string;
};

export type OverlayCard = {
  id: string;
  title: string;
  metrics: OverlayMetric[];
};

export type VideoPair = {
  id: string;
  labelLeft: string;
  labelRight: string;
  leftSrc: string;  // /resources/...
  rightSrc: string; // /resources/...
  overlays?: OverlayCard[];
};

export type Building = {
  id: string;
  name: string;
  sequences: VideoPair[]; // exterior pair, interior pair, etc.
};

export const BUILDINGS: Building[] = [
  {
    id: "building-01",
    name: "PAINT SHOP",
    sequences: [
      {
        id: "b01-ext",
        labelLeft: "VIDEO: PAINTSHOP REAL",
        labelRight: "VIDEO: PAINTSHOP MODELO",
        leftSrc: "/resources/videobased/building-01/PAINTSHOP REAL.mp4",
        rightSrc: "/resources/videobased/building-01/PAINTSHOP MODELO.mp4",
        overlays: [
          {
            id: "ext-kpis",
            title: "EXT - KPIs",
            metrics: [
              { title: "Avance general", value: "88%" },
              { title: "Estructura", value: "100%" },
              { title: "Cubierta", value: "96%" },
            ],
          },
        ],
      },
      {
        id: "b01-int",
        labelLeft: "VIDEO: PAINTSHOP INTERIOR REAL",
        labelRight: "VIDEO: PAINTSHOP INTERIOR MODELO",
        leftSrc: "/resources/videobased/building-01/PAINTSHOP INTERIOR REAL.mp4",
        rightSrc: "/resources/videobased/building-01/PAINTSHOP INTERIOR MODELO.mp4",
        overlays: [
          {
            id: "int-kpis",
            title: "INT - KPIs",
            metrics: [
              { title: "MEP", value: "77%" },
              { title: "Acabados", value: "65%" },
              { title: "Seguridad", value: "OK" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "building-02",
    name: "BIW",
    sequences: [
      {
        id: "b02-ext",
        labelLeft: "VIDEO: BIW EXTERIOR REAL",
        labelRight: "VIDEO: BIW EXTERIOR BIM",
        leftSrc: "/resources/videobased/building-02/BIW EXTERIOR REAL.mp4",
        rightSrc: "/resources/videobased/building-02/BIW EXTERIOR BIM.mp4",
        overlays: [
          {
            id: "biw-kpis",
            title: "BIW - KPIs",
            metrics: [
              { title: "Avance general", value: "74%" },
              { title: "Cimentación", value: "100%" },
              { title: "Estructura", value: "82%" },
            ],
          },
        ],
      },
      {
        id: "b02-int",
        labelLeft: "VIDEO: BIW INTERIOR REAL",
        labelRight: "VIDEO: BIW INTERIOR BIM",
        leftSrc: "/resources/videobased/building-02/BIW INTERIOR REAL.mp4",
        rightSrc: "/resources/videobased/building-02/BIW INTERIOR BIM.mp4",
      },
    ],
  },
];
