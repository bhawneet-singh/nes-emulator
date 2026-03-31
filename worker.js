import { Bus } from "./bus/bus.js"

// onmessage = async () => {
//   const response = await fetch("./roms/smb.nes")
//   const cartridge = await response.arrayBuffer()
//
//   const bus = new Bus({ cartridge })
//   let last = 0
//
//   for (let i = 0; i < 2; i++) {
//     const cycles = bus.cpu.clock()
//     for (let j = 0; j < cycles * 3; j++) {
//       bus.ppu.clock()
//     }
//
//     if ((performance.now() - last) > 50) {
//       postMessage({ type: "cpu", data: { flags: bus.cpu.flags, registers: bus.cpu.register, programCounter: bus.cpu.programCounter, stackPointer: bus.cpu.stackPointer } })
//       last = performance.now()
//     }
//   }
//   postMessage({ type: "cpu", data: { flags: bus.cpu.flags, registers: bus.cpu.register, programCounter: bus.cpu.programCounter, stackPointer: bus.cpu.stackPointer } })
//
//   console.log("nametables || ", bus.ppu.nametables)
//   console.log("nmi || ", bus.ppu.nmi)
// }
//

const response = await fetch("./roms/smb.nes")
const cartridge = await response.arrayBuffer()
const bus = new Bus({ cartridge })

let totalCycles = 0
let logEnable = false
let speed = 0

onmessage = async (event) => {
  const data = event.data

  if (data.step) {
    const cycles = bus.cpu.clock()
    console.log(bus.cpu, bus.cpu.programCounter.toString("16"))
    for (let j = 0; j < cycles * 3; j++) {
      bus.ppu.clock()
    }

    totalCycles += cycles
    postMessage({ type: "cpu", data: { cycles: totalCycles, flags: bus.cpu.flags, registers: bus.cpu.register, programCounter: bus.cpu.programCounter, stackPointer: bus.cpu.stackPointer } })
    postMessage({ type: "ram", data: { ram: bus.ram } })
    postMessage({ type: "display", data: bus.ppu.framebuffer })
  } else if (data.run) {
    function frame() {
      let last = 0
      let animationFrame
      for (let i = 0; i < 3000; i++) {
        const cycles = bus.cpu.clock()
        if (logEnable)
          console.log(bus.cpu.programCounter.toString("16"))
        // if (bus.cpu.nmi > 1) {
        //   // postMessage({ type: "ram", data: { ram: bus.ram } })
        //   // console.log(bus.cpu, bus.cpu.programCounter.toString("16"))
        //   return
        //   if (bus.ram[0x0352] === 0x53) {
        //     console.log(bus.ppu.nmi, bus.cpu.programCounter.toString("16"))
        //     break
        //   }
        // }
        for (let j = 0; j < cycles * 3; j++) {
          bus.ppu.clock()
        }
        // totalCycles += cycles
        // if ((performance.now() - last) > 50) {
        //   postMessage({ type: "cpu", data: { cycles: totalCycles, flags: bus.cpu.flags, registers: bus.cpu.register, programCounter: bus.cpu.programCounter, stackPointer: bus.cpu.stackPointer } })
        //   // postMessage({ type: "ram", data: { ram: bus.ram } })
        //   last = performance.now()
        // }
      }
      // if (speed)
      // postMessage({ type: "display", data: bus.ppu.framebuffer })
      // postMessage({ type: "cpu", data: { cycles: totalCycles, flags: bus.cpu.flags, registers: bus.cpu.register, programCounter: bus.cpu.programCounter, stackPointer: bus.cpu.stackPointer } })
      // postMessage({ type: "ram", data: { ram: bus.cartridge.prgRom } })
      setTimeout(frame, speed)
    }
    frame()
  } else if (data.ppu) {
    bus.ppu.clock()
    postMessage({ type: "ram", data: { ram: bus.ppu.nametables } })
    postMessage({ type: "display", data: bus.ppu.framebuffer })
  } else if (data.controller) {
    bus.controller = data.data
  } else if (data.log) {
    // logEnable = true
    speed = 550

  } else if (data.frame) {
    bus.ppu.framebuffer = new Uint8ClampedArray(data.framebuffer)
  }
}
