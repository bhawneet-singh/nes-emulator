import Debugger from "./debugger/debugger.js"
const worker = new Worker("startup.js", { type: "module" })


window.videoMemory = new SharedArrayBuffer(16)


worker.onmessage = (e) => {
  if (e.data.type === "init-success") {
    const nesDebugger = new Debugger({ nes: worker, prgRom: e.data.prgRom })
  }
}

worker.postMessage({ action: "start" })
