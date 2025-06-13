import Debugger from "./debugger/debugger.js"
const worker = new Worker("startup.js", { type: "module" })


window.nmi = new SharedArrayBuffer(16)
worker.onmessage = (e) => {
  if (e.data.type === "init-success") {
    new Debugger({ nes: worker, prgRom: e.data.prgRom })
  }
}

worker.postMessage({ action: "start", nmi })
