import { Bus } from "./bus/bus.js"
const response = await fetch("./roms/smb.nes")
const cartridge = await response.arrayBuffer()

new Bus({ cartridge })
