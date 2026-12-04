export const size = {"w":658,"h":1708,"visualWidth":580};

const spriteBase = new URL(document.documentElement.dataset.spriteBase ?? "/v3/assets/character/sprites/", document.baseURI);
export const spriteUrl = (name) => new URL(`${name}.webp`, spriteBase).href;

export const joints = {
  headTop: [318, 21],
  headCenter: [318, 171],
  neck: [318, 321],
  pelvis: [322, 974],
  shoulderL: [179, 420],
  shoulderR: [470, 420],
  elbowL: [102, 713],
  elbowR: [553, 713],
  wristL: [74, 917],
  wristR: [585, 917],
  handL: [83, 1043],
  handR: [573, 1042],
  hipL: [237, 966],
  hipR: [403, 966],
  kneeL: [232, 1236],
  kneeR: [413, 1236],
  ankleL: [231, 1509],
  ankleR: [417, 1509],
  footL: [188, 1655],
  footR: [461, 1655],
};

export const parts = [
  { name: "shinL", from: "kneeL", to: "ankleL", anchorFrom: [56, 25], anchorTo: [55, 298] },
  { name: "shinR", from: "kneeR", to: "ankleR", anchorFrom: [53, 24], anchorTo: [57, 297] },
  { name: "thighL", from: "hipL", to: "kneeL", anchorFrom: [99, 74], anchorTo: [95, 344] },
  { name: "thighR", from: "hipR", to: "kneeR", anchorFrom: [105, 74], anchorTo: [115, 344] },
  { name: "torso", from: "neck", to: "pelvis", anchorFrom: [169, 42], anchorTo: [174, 696] },
  { name: "upperArmL", from: "shoulderL", to: "elbowL", anchorFrom: [123, 66], anchorTo: [46, 358] },
  { name: "upperArmR", from: "shoulderR", to: "elbowR", anchorFrom: [52, 63], anchorTo: [134, 356] },
  { name: "foreArmL", from: "elbowL", to: "wristL", anchorFrom: [57, 45], anchorTo: [29, 249] },
  { name: "foreArmR", from: "elbowR", to: "wristR", anchorFrom: [57, 48], anchorTo: [90, 252] },
  { name: "handL", from: "wristL", to: "handL", anchorFrom: [35, 34], anchorTo: [43, 160] },
  { name: "handR", from: "wristR", to: "handR", anchorFrom: [52, 34], anchorTo: [39, 158] },
  { name: "footL", from: "ankleL", to: "footL", anchorFrom: [111, 29], anchorTo: [67, 175] },
  { name: "footR", from: "ankleR", to: "footR", anchorFrom: [52, 28], anchorTo: [95, 174] },
  { name: "head", from: "neck", to: "headTop", anchorFrom: [130, 308], anchorTo: [130, 8] },
];

export function jointDistance(from, to) {
  const [x1, y1] = joints[from];
  const [x2, y2] = joints[to];
  return Math.hypot(x2 - x1, y2 - y1);
}
