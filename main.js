import { Bus } from "./bus/bus.js"
import { writeRegister } from "./apu/apu.js"
import ThreadCommunicator from "./debugger/debugger.js"

const worker = new Worker("/worker.js", { type: "module" })

const response = await fetch("./roms/smb.nes")
const cartridge = await response.arrayBuffer()
const bus = new Bus({ cartridge })

const ppuMemory = new SharedArrayBuffer(256 * 240 * 4)
const th = new ThreadCommunicator({ worker, bus, writeRegister, ppuMemory })

worker.postMessage({
  start: true
})

init.onclick = () => {
  worker.postMessage({ frame: true, framebuffer: ppuMemory })
}

start.onclick = () => {
  worker.postMessage({ run: true, address: th.stopAddress })
}

f.onclick = () => {
  const event = new KeyboardEvent("keydown", {
    key: "f",
    code: "f",
    keyCode: 13,   // deprecated but sometimes needed
    which: 13,
    bubbles: true,
    cancelable: true
  })
  document.dispatchEvent(event)
}

window.addEventListener("keydown", (event) => {
  if (event.key === "i") {
    worker.postMessage({ step: true })
  }

  if (event.key === "u") {
    worker.postMessage({ run: true, address: th.stopAddress })
  }

  if (event.key === "p") {
    worker.postMessage({ log: true })
  }

  if (event.key == "t") {
    worker.postMessage({ frame: true, framebuffer: ppuMemory })
  }
})
