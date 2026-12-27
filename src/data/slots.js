import { getBrand } from '../utils/compatibility'

// ===== SLOTS =====
// the 5 parts of a build, in the order you normally pick them
// short = name on phones, group = which side of the question a part is on, before = first word of that question
// hint = one line for first-time builders
const slots = [
  {
    key: "cpu",
    short: "CPU",
    label: "CPU",
    hint: "Start with your CPU. Both are good, it just has to match your motherboard.",
    group: (part) => part.name.split(" ")[0],
  },
  {
    key: "motherboard",
    short: "Board",
    label: "Motherboard",
    before: "For",
    hint: "Your motherboard has to have the same socket as your CPU.",
    group: (part) => getBrand(part.socket),
  },
  {
    key: "ram",
    short: "RAM",
    label: "RAM",
    hint: "Your motherboard only takes one type of RAM.",
    group: (part) => part.ramType,
  },
  {
    key: "gpu",
    short: "GPU",
    label: "Graphics card",
    hint: "Any brand works. Pick the graphics card that suits your monitor.",
    group: (part) => part.name.split(" ")[0],
  },
  {
    key: "psu",
    short: "PSU",
    label: "Power supply",
    title: "How much power?",
    hint: "Get a power supply with more watts than your parts need.",
    group: null,   // no sides to pick from, any brand works
  },
]

export const emptyBuild = {
  cpu: null,
  motherboard: null,
  ram: null,
  gpu: null,
  psu: null,
}

export default slots
