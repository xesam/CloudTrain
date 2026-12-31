// Sizes use the same rail coordinates as train.ts. Keep the scenery in sync with each vehicle.
export const capacity = 5,
  spacing = 352
export type Roof = [x: number, y: number, width: number]
type Engine = {
  name: string
  number: string
  type: 'steam' | 'freight' | 'express' | 'crane' | 'electric' | 'diesel'
  paint: string[]
  radius: number
  drivers: number[]
  leading: number[]
  roofs: Roof[]
  coachRoof: Roof
  acceleration: number
  pitches: number[]
}

const steamRoof: Roof[] = [
  [8, -226, 145],
  [322, -231, 74],
]
const coachRoof: Roof = [20, -183, 287]
const engines: Record<string, Engine> = {
  red: {
    name: '知乐号',
    number: '001',
    type: 'steam',
    paint: ['#ff9952', '#df452d', '#b02924', '#771f28'],
    radius: 42,
    drivers: [62, 158, 254],
    leading: [328, 384],
    roofs: steamRoof,
    coachRoof,
    acceleration: 0.72,
    pitches: [372, 468, 557, 747],
  },
  green: {
    name: '大轮号',
    number: '002',
    type: 'steam',
    paint: ['#bcec86', '#35ad72', '#08745c', '#104249'],
    radius: 59,
    drivers: [89, 222],
    leading: [328, 384],
    roofs: steamRoof,
    coachRoof,
    acceleration: 0.55,
    pitches: [294, 440, 590, 879],
  },
  blue: {
    name: '大力号',
    number: '003',
    type: 'freight',
    paint: ['#a8effa', '#418fda', '#2156a8', '#182f67'],
    radius: 32,
    drivers: [43, 112, 181, 259, 328, 397],
    leading: [],
    roofs: [
      [12, -178, 223],
      [255, -224, 138],
    ],
    coachRoof: [12, -179, 302],
    acceleration: 0.49,
    pitches: [202, 256, 303, 405],
  },
  white: {
    name: '飞云号',
    number: '004',
    type: 'express',
    paint: ['#ffffff', '#fffaf1', '#e0ecfa', '#8499c1'],
    radius: 24,
    drivers: [48, 106, 286, 344],
    leading: [],
    roofs: [[4, -181, 154]],
    coachRoof: [10, -181, 310],
    acceleration: 1.2,
    pitches: [495, 665, 990, 1320],
  },
  yellow: {
    name: '小吊车',
    number: '005',
    type: 'crane',
    paint: ['#fff383', '#ffc032', '#f48427', '#a74227'],
    radius: 34,
    drivers: [54, 130, 287, 363],
    leading: [],
    roofs: [[6, -209, 129]],
    coachRoof: [26, -163, 274],
    acceleration: 0.6,
    pitches: [415, 519, 832, 1038],
  },
  black: {
    name: '黑山号',
    number: '006',
    type: 'steam',
    paint: ['#908393', '#464555', '#29293a', '#151327'],
    radius: 38,
    drivers: [43, 124, 205, 286],
    leading: [368],
    roofs: steamRoof,
    coachRoof,
    acceleration: 0.4,
    pitches: [164, 245, 330, 491],
  },
  holiday: {
    name: '圣诞号',
    number: '007',
    type: 'steam',
    paint: ['#ff9173', '#e83b48', '#b2173a', '#741a39'],
    radius: 46,
    drivers: [55, 157, 259],
    leading: [338, 393],
    roofs: steamRoof,
    coachRoof,
    acceleration: 0.85,
    pitches: [523, 784, 1046, 1569],
  },
  bolt: {
    name: '闪电号',
    number: '008',
    type: 'electric',
    paint: ['#a1faff', '#23c7fa', '#1063cf', '#173477'],
    radius: 30,
    drivers: [50, 129, 298, 377],
    leading: [],
    roofs: [[22, -188, 282]],
    coachRoof,
    acceleration: 1.45,
    pitches: [440, 554, 880, 1319],
  },
  thunder: {
    name: '雷霆号',
    number: '009',
    type: 'electric',
    paint: ['#e2bfff', '#9857da', '#5c309f', '#302159'],
    radius: 31,
    drivers: [42, 109, 176, 252, 319, 386],
    leading: [],
    roofs: [[30, -196, 362]],
    coachRoof: [12, -179, 302],
    acceleration: 0.68,
    pitches: [185, 233, 370, 555],
  },
  mint: {
    name: '薄荷号',
    number: '010',
    type: 'electric',
    paint: ['#b8ffee', '#3aceb0', '#078581', '#164c59'],
    radius: 36,
    drivers: [56, 144, 284, 372],
    leading: [],
    roofs: [[46, -192, 335]],
    coachRoof,
    acceleration: 0.95,
    pitches: [330, 392, 660, 988],
  },
  spring: {
    name: '春风号',
    number: '011',
    type: 'diesel',
    paint: ['#ffdf76', '#ffa528', '#ef671a', '#a33828'],
    radius: 32,
    drivers: [43, 112, 181, 259, 328, 397],
    leading: [],
    roofs: [
      [10, -182, 214],
      [238, -223, 166],
    ],
    coachRoof,
    acceleration: 0.72,
    pitches: [239, 359, 478, 717],
  },
  forest: {
    name: '森林小火车',
    number: '012',
    type: 'steam',
    paint: ['#c9ec77', '#519546', '#186549', '#143e3f'],
    radius: 38,
    drivers: [54, 154],
    leading: [272],
    roofs: [
      [8, -226, 145],
      [232, -231, 74],
    ],
    coachRoof,
    acceleration: 0.72,
    pitches: [349, 523, 698, 1047],
  },
  rack: {
    name: '齿轨登山列车',
    number: '013',
    type: 'electric',
    paint: ['#ffac84', '#f23d36', '#b01e36', '#732339'],
    radius: 32,
    drivers: [48, 118, 307, 377],
    leading: [],
    roofs: [[14, -196, 394]],
    coachRoof,
    acceleration: 0.72,
    pitches: [327, 490, 654, 980],
  },
}
export const fleet = Object.entries(engines).map(([id, vehicle]) => ({
  ...vehicle,
  id,
  shorter: id === 'forest' ? 90 : 0,
  lampHeight: vehicle.type === 'express' || vehicle.type === 'crane' ? -82 : -130,
  axles: [...vehicle.drivers, ...vehicle.leading],
  roofs: [
    ...vehicle.roofs,
    ...Array.from({ length: capacity }, (_, i): Roof => [
      vehicle.coachRoof[0] - spacing * (i + 1),
      vehicle.coachRoof[1],
      vehicle.coachRoof[2],
    ]),
  ],
}))
export type Vehicle = (typeof fleet)[number]
