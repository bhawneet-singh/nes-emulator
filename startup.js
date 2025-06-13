import { Bus } from "./bus/bus.js"

let bus = null

onmessage = async (event) => {
  globalThis.nmi = []
  const action = event.data.action
  if (action === "start") {
    const response = await fetch("/roms/smb.nes")
    const cartridge = await response.arrayBuffer()
    bus = new Bus({ cartridge, nmi: event.data.nmi })
  }
}
