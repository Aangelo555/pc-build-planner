// ===== PARTS DATA =====
// Prices are rough SGD estimates, checked against Singapore shops in Dec 2026
// old = not in the list anymore, only kept so saved builds that use it still open

const parts = {

  // ----- CPUs -----
  cpu: [
    { id: "cpu1", name: "AMD Ryzen 5 5600", price: 179, socket: "AM4", cores: 6, watts: 65 },
    { id: "cpu6", name: "AMD Ryzen 7 5700X", price: 235, socket: "AM4", cores: 8, watts: 65 },
    { id: "cpu2", name: "AMD Ryzen 5 7600", price: 265, socket: "AM5", cores: 6, watts: 65 },
    { id: "cpu7", name: "AMD Ryzen 5 9600X", price: 329, socket: "AM5", cores: 6, watts: 65 },
    { id: "cpu3", name: "AMD Ryzen 7 7800X3D", price: 499, socket: "AM5", cores: 8, watts: 120 },
    { id: "cpu8", name: "AMD Ryzen 7 9800X3D", price: 629, socket: "AM5", cores: 8, watts: 120 },
    { id: "cpu9", name: "Intel Core i5-14400", price: 279, socket: "LGA1700", cores: 10, watts: 65 },
    { id: "cpu5", name: "Intel Core i7-14700K", price: 579, socket: "LGA1700", cores: 20, watts: 125 },
    { id: "cpu10", name: "Intel Core Ultra 5 250K Plus", price: 349, socket: "LGA1851", cores: 18, watts: 125 },
    { id: "cpu11", name: "Intel Core Ultra 7 270K Plus", price: 479, socket: "LGA1851", cores: 24, watts: 125 },

    { id: "cpu4", name: "Intel Core i5-13400F", price: 289, socket: "LGA1700", cores: 10, watts: 65, old: true },
  ],

  // ----- Motherboards -----
  motherboard: [
    { id: "mb6", name: "MSI B550M Pro-VDH WiFi", price: 169, socket: "AM4", ramType: "DDR4", size: "mATX" },
    { id: "mb7", name: "MSI B550 Gaming WiFi 6E", price: 259, socket: "AM4", ramType: "DDR4", size: "ATX" },
    { id: "mb2", name: "ASUS TUF Gaming B650-Plus", price: 289, socket: "AM5", ramType: "DDR5", size: "ATX" },
    { id: "mb8", name: "Gigabyte B850M Eagle", price: 310, socket: "AM5", ramType: "DDR5", size: "mATX" },
    { id: "mb3", name: "MSI B650 Tomahawk WiFi", price: 329, socket: "AM5", ramType: "DDR5", size: "ATX" },
    { id: "mb9", name: "MSI B850 Tomahawk Max", price: 499, socket: "AM5", ramType: "DDR5", size: "ATX" },
    { id: "mb4", name: "Gigabyte B760M DS3H DDR4", price: 199, socket: "LGA1700", ramType: "DDR4", size: "mATX" },
    { id: "mb10", name: "ASUS Prime B760M-A WiFi", price: 295, socket: "LGA1700", ramType: "DDR5", size: "mATX" },
    { id: "mb11", name: "Gigabyte B860M Eagle", price: 269, socket: "LGA1851", ramType: "DDR5", size: "mATX" },
    { id: "mb12", name: "MSI B860 Gaming Plus", price: 379, socket: "LGA1851", ramType: "DDR5", size: "ATX" },

    { id: "mb1", name: "MSI B550 Tomahawk", price: 219, socket: "AM4", ramType: "DDR4", size: "ATX", old: true },
    { id: "mb5", name: "ASUS Prime Z790-P", price: 339, socket: "LGA1700", ramType: "DDR5", size: "ATX", old: true },
  ],

  // ----- RAM -----
  ram: [
    { id: "ram1", name: "Kingston Fury Beast 16GB", price: 199, ramType: "DDR4", size: "16GB", speed: "3200MHz" },
    { id: "ram2", name: "Corsair Vengeance LPX 32GB", price: 379, ramType: "DDR4", size: "32GB", speed: "3600MHz" },
    { id: "ram5", name: "Kingston Fury Beast 16GB", price: 329, ramType: "DDR5", size: "16GB", speed: "5600MHz" },
    { id: "ram4", name: "G.Skill Flare X5 32GB", price: 699, ramType: "DDR5", size: "32GB", speed: "6000MHz" },
    { id: "ram3", name: "Corsair Vengeance 32GB", price: 749, ramType: "DDR5", size: "32GB", speed: "6000MHz" },
  ],

  // ----- GPUs -----
  // screen = the monitor it's a good match for
  gpu: [
    { id: "gpu6", name: "NVIDIA RTX 5060", price: 699, vram: "8GB", screen: "1080p", watts: 145 },
    { id: "gpu7", name: "NVIDIA RTX 5060 Ti", price: 1199, vram: "16GB", screen: "1080p", watts: 180 },
    { id: "gpu8", name: "NVIDIA RTX 5070", price: 1299, vram: "12GB", screen: "1440p", watts: 250 },
    { id: "gpu9", name: "NVIDIA RTX 5070 Ti", price: 1799, vram: "16GB", screen: "4K", watts: 300 },
    { id: "gpu10", name: "NVIDIA RTX 5080", price: 2799, vram: "16GB", screen: "4K", watts: 360 },
    { id: "gpu11", name: "AMD RX 9060 XT", price: 819, vram: "16GB", screen: "1080p", watts: 160 },
    { id: "gpu12", name: "AMD RX 9070", price: 1199, vram: "16GB", screen: "1440p", watts: 220 },
    { id: "gpu13", name: "AMD RX 9070 XT", price: 1349, vram: "16GB", screen: "4K", watts: 304 },

    { id: "gpu1", name: "NVIDIA RTX 4060", price: 449, vram: "8GB", screen: "1080p", watts: 115, old: true },
    { id: "gpu2", name: "AMD RX 7800 XT", price: 749, vram: "16GB", screen: "1440p", watts: 263, old: true },
    { id: "gpu3", name: "NVIDIA RTX 4070 Super", price: 899, vram: "12GB", screen: "1440p", watts: 220, old: true },
    { id: "gpu4", name: "NVIDIA RTX 4080 Super", price: 1499, vram: "16GB", screen: "4K", watts: 320, old: true },
    { id: "gpu5", name: "NVIDIA RTX 4090", price: 2899, vram: "24GB", screen: "4K", watts: 450, old: true },
  ],

  // ----- Power supplies -----
  psu: [
    { id: "psu1", name: "Corsair CV550", price: 89, wattage: 550, rating: "Bronze" },
    { id: "psu2", name: "MSI MAG A650BN", price: 105, wattage: 650, rating: "Bronze" },
    { id: "psu3", name: "Corsair RM750e", price: 169, wattage: 750, rating: "Gold" },
    { id: "psu4", name: "Seasonic Focus GX-850", price: 209, wattage: 850, rating: "Gold" },
    { id: "psu5", name: "Corsair RM1000x", price: 299, wattage: 1000, rating: "Gold" },
  ],
}

export default parts
