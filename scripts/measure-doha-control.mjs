import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const { points } = read("../data/doha-geographic-control.json");
const plots = read("../data/doha-residential-plan.json");

// Local east/north coordinates at the first control, using WGS84 curvature.
const [lon0, lat0] = points[0].wgs84;
const radians = Math.PI / 180;
const eccentricitySquared = 0.00669437999014;
const latitude = lat0 * radians;
const denominator = Math.sqrt(1 - eccentricitySquared * Math.sin(latitude) ** 2);
const eastPerDegree = 6378137 / denominator * Math.cos(latitude) * radians;
const northPerDegree = 6378137 * (1 - eccentricitySquared) / denominator ** 3 * radians;
const metric = ([longitude, lat]) => [(longitude - lon0) * eastPerDegree, (lat - lat0) * northPerDegree];

function centroid(ring) {
  let twiceArea = 0, xSum = 0, ySum = 0;
  for (let index = 0; index < ring.length; index++) {
    const [x, y] = ring[index], [nx, ny] = ring[(index + 1) % ring.length];
    const cross = x * ny - nx * y;
    twiceArea += cross;
    xSum += (x + nx) * cross;
    ySum += (y + ny) * cross;
  }
  return [xSum / (3 * twiceArea), ySum / (3 * twiceArea)];
}

function fit(samples, model) {
  const mean = (values) => values.reduce((total, value) => total + value, 0) / values.length;
  const xMean = mean(samples.map(({ pixel }) => pixel[0]));
  const yMean = mean(samples.map(({ pixel }) => pixel[1]));
  const eMean = mean(samples.map(({ ground }) => ground[0]));
  const nMean = mean(samples.map(({ ground }) => ground[1]));
  let xx = 0, yy = 0, xy = 0, xe = 0, ye = 0, xn = 0, yn = 0;
  for (const { pixel, ground } of samples) {
    const x = pixel[0] - xMean, y = pixel[1] - yMean;
    const e = ground[0] - eMean, n = ground[1] - nMean;
    xx += x * x; yy += y * y; xy += x * y;
    xe += x * e; ye += y * e; xn += x * n; yn += y * n;
  }
  // Pixels have a downward Y axis, unlike geographic north.
  const determinant = xx * yy - xy ** 2;
  if (determinant <= 0) throw new Error("Controls must span two dimensions");
  const a = (xe - yn) / (xx + yy), b = (xn + ye) / (xx + yy);
  const matrix = model === "similarity" ? [a, b, b, -a] : [
    (xe * yy - ye * xy) / determinant, (ye * xx - xe * xy) / determinant,
    (xn * yy - yn * xy) / determinant, (yn * xx - xn * xy) / determinant,
  ];
  return ([x, y]) => [
    eMean + matrix[0] * (x - xMean) + matrix[1] * (y - yMean),
    nMean + matrix[2] * (x - xMean) + matrix[3] * (y - yMean),
  ];
}

function contains(ring, [x, y]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rms = (errors) => Math.sqrt(errors.reduce((sum, error) => sum + error ** 2, 0) / errors.length);
const round = (number) => Number(number.toFixed(2));
const results = [];
let previewTransform;
for (const pixelReference of ["centroid", "label"]) {
  const samples = points.map(({ plot, wgs84 }) => {
    const row = plots.find(({ number }) => number === plot);
    return { plot, ring: row.ring, ground: metric(wgs84), pixel: pixelReference === "label" ? row.label : centroid(row.ring) };
  });
  for (const model of ["similarity", "affine"]) {
    const transform = fit(samples, model);
    if (pixelReference === "label" && model === "similarity") previewTransform = transform;
    const fitted = samples.map(({ pixel, ground }) => distance(transform(pixel), ground));
    const heldOut = samples.map(({ pixel, ground }, index) => {
      const prediction = fit(samples.filter((_, i) => i !== index), model)(pixel);
      return distance(prediction, ground);
    });
    results.push({
      pixelReference, model, fittedRmsM: round(rms(fitted)), heldOutRmsM: round(rms(heldOut)),
      plots: samples.map(({ plot, ground, ring }, index) => ({
        plot, fittedErrorM: round(fitted[index]), heldOutErrorM: round(heldOut[index]),
        withinFittedBoundary: contains(ring.map(transform), ground),
      })),
    });
  }
}
const origin = previewTransform([0, 0]);
const unitX = previewTransform([1, 0]);
const unitY = previewTransform([0, 1]);
const a = unitX[0] - origin[0], b = unitX[1] - origin[1];
const c = unitY[0] - origin[0], d = unitY[1] - origin[1];
const geographic = ([x, y]) => {
  const [east, north] = previewTransform([x, y]);
  return [lon0 + east / eastPerDegree, lat0 + north / northPerDegree];
};
const corners = [[0, 0], [1600, 0], [1600, 1558], [0, 1558]].map(previewTransform);
const east = corners.map(([e]) => e), south = corners.map(([, n]) => -n);
const scale = Math.hypot(a, b);
const report = {
  model: "label_similarity",
  surveyApproved: false,
  scaleMPerPixel: scale,
  rotationFromPixelXAxisDeg: Math.atan2(b, a) / radians,
  // Screen units retain the original pixel scale while the frame is north-up.
  matrix: [a, -b, c, -d, origin[0], -origin[1]].map((value) => value / scale),
  viewBox: [Math.min(...east), Math.min(...south), Math.max(...east) - Math.min(...east), Math.max(...south) - Math.min(...south)].map((value) => value / scale),
  plotCenters: Object.fromEntries(plots.map((plot) => [plot.number, geographic(plot.label)])),
  results,
};
if (process.argv.includes("--write-preview")) {
  writeFileSync(new URL("../data/doha-geographic-fit.json", import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
console.log(JSON.stringify(report, null, 2));
