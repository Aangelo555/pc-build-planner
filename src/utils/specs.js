// ===== SPECS =====
// Turns a part's specs into one short line, like "8 cores, uses 120W"
// the socket is left out, it's already the title of the box
export function getSpecs(part) {
  const specs = []
  if (part.cores) specs.push(part.cores + " cores")
  if (part.ramType) specs.push(part.ramType)
  if (part.size) specs.push(part.size)
  if (part.speed) specs.push(part.speed)
  if (part.vram) specs.push(part.vram + " memory")
  if (part.watts) specs.push("uses " + part.watts + "W")
  if (part.wattage) specs.push(part.wattage + "W")
  if (part.rating) specs.push("80+ " + part.rating)
  return specs.join(", ")
}
