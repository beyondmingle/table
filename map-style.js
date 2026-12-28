/* 一覧の地図の見た目。背景の地図は OpenFreeMap（無料、登録不要。元データは OpenStreetMap）。
   色を変えたいときは、MAP_COLORS だけ書き換える */
const MAP_COLORS = {
  ground: "#f8f4ea", town: "#f3ecdd", water: "#b9e2f6", green: "#d3ebcf", building: "#e9e1d1",
  road: "#ffffff", roadEdge: "#ded6c6", mainRoad: "#ffe88a", mainEdge: "#e3c65a", rail: "#aaa396", border: "#b9b1a2",
  text: "#3b3833", waterText: "#2b7fa3", halo: "#fffdf8",
};
const MAP_STYLE = (() => {
  const C = MAP_COLORS;
  const line = (id, src, filter, color, width, extra = {}, minzoom = 0) => ({
    id, type: "line", source: "osm", "source-layer": src, minzoom, filter,
    layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": color, "line-width": width, ...extra },
  });
  const grow = (...stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];
  const fill = (id, src, color, filter, minzoom = 0) => ({ id, type: "fill", source: "osm", "source-layer": src, minzoom, ...(filter && { filter }), paint: { "fill-color": color } });
  const cls = (...v) => ["match", ["get", "class"], v, true, false];
  const ja = ["coalesce", ["get", "name:ja"], ["get", "name"]];
  // 地図の文字は自動翻訳されないので、大きな地名にはローマ字も添える
  const both = ["case", ["has", "name:latin"], ["case", ["==", ja, ["get", "name:latin"]], ja, ["format", ja, {}, "\n", {}, ["get", "name:latin"], { "font-scale": 0.72 }]], ja];
  const label = (id, src, filter, size, field, minzoom = 0, maxzoom = 24, layout = {}, color = C.text) => ({
    id, type: "symbol", source: "osm", "source-layer": src, minzoom, maxzoom, filter,
    layout: { "text-field": field, "text-font": ["Noto Sans Bold"], "text-size": size, "text-max-width": 8, "text-padding": 6, ...layout },
    paint: { "text-color": color, "text-halo-color": C.halo, "text-halo-width": 1.6 },
  });
  const big = cls("motorway", "trunk", "primary"), mid = cls("secondary", "tertiary"), small = cls("minor", "service");
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: { osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" } },
    layers: [
      { id: "ground", type: "background", paint: { "background-color": C.ground } },
      fill("town", "landuse", C.town, cls("residential", "suburb", "neighbourhood", "commercial", "retail")),
      fill("wood", "landcover", C.green, cls("wood", "grass")),
      fill("park", "park", C.green, null, 11),
      fill("water", "water", C.water),
      line("river", "waterway", cls("river", "canal"), C.water, grow(8, .8, 14, 4)),
      line("stream", "waterway", cls("stream", "ditch", "drain"), C.water, 1, {}, 13),
      fill("building", "building", C.building, null, 14),
      line("rail", "transportation", cls("rail"), C.rail, grow(9, .8, 16, 3)),
      line("rail-dash", "transportation", cls("rail"), C.road, grow(12, .6, 16, 1.8), { "line-dasharray": [4, 4] }, 12),
      line("small-edge", "transportation", small, C.roadEdge, grow(13, 1.6, 18, 15), {}, 13),
      line("mid-edge", "transportation", mid, C.roadEdge, grow(9, 1.2, 18, 24), {}, 9),
      line("big-edge", "transportation", big, C.mainEdge, grow(7, 1.2, 18, 30), {}, 7),
      line("small", "transportation", small, C.road, grow(13, .8, 18, 12), {}, 13),
      line("mid", "transportation", mid, C.road, grow(9, .6, 18, 20), {}, 9),
      line("big", "transportation", big, C.mainRoad, grow(7, .6, 18, 25), {}, 7),
      line("border", "boundary", ["all", ["<=", ["get", "admin_level"], 7], ["!=", ["get", "maritime"], 1]], C.border, 1, { "line-dasharray": [3, 3] }),
      label("road-name", "transportation_name", ["has", "name"], 11, ja, 14, 24, { "symbol-placement": "line" }),
      label("water-name", "water_name", ["has", "name"], 13, ja, 0, 24, {}, C.waterText),
      label("river-name", "waterway", cls("river"), 12, ja, 11, 24, { "symbol-placement": "line" }, C.waterText),
      label("station", "poi", ["all", cls("railway"), ["match", ["get", "subclass"], ["station", "halt"], true, false]], 12, ja, 12),
      label("village", "place", cls("village", "suburb", "quarter", "neighbourhood", "hamlet"), 12, ja, 12),
      label("town-name", "place", cls("town"), 14, both, 9, 15),
      label("city-name", "place", cls("city"), ["interpolate", ["linear"], ["zoom"], 6, 13, 12, 19], both, 5, 15),
    ],
  };
})();
