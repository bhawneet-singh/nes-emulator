import { ControlUnit } from "./controlunit/controlunit.js"

class CPU {
  constructor({ bus }) {
    this.bus = bus
    this.programCounter = 0x8000
    this.stackPointer = 0
    this.debug = globalThis.bool
    this.flags = { N: 0, Z: 0, C: 0, I: 0, D: 0, V: 0 }
    this.register = {
      A: 0,
      X: 0,
      Y: 0,
      instructionRegister: 0
    }

    this.controlunit = new ControlUnit({ cpu: this })
    this.nmi = false
    this.lastUpdate = performance.now()
    if (bus)
      this.nmiVector = ((bus.read(0xfffb) << 8) | bus.read(0xfffa)) || 0xc85f
    if (bus)
      this.resetVector = ((bus.read(0xfffd) << 8 | bus.read(0xfffc)))

    this.programCounter = this.resetVector || 0xc79e
    console.log("nmi-res", this.nmiVector.toString("16"), this.resetVector.toString("16"))
  }

  setBreakPoint = (breakPoint) => this.breakPoint = breakPoint
  runCpu = ({ cycle = 120_000 } = {}) => {
    for (let i = 0; i < cycle; i++) {
      if (this.programCounter === this.breakPoint) {
        // this.bus.updateRam()
        return this.bus.debugger.update()
      }

      if (this.nmi) {
        this.nmi = false
        this.controlunit.operations.stack.nmi()
        // this.bus.ppu.updateScreen()
      }

      if ((performance.now() - this.lastUpdate) > 250) {
        this.bus.debugger.update()
        // this.bus.updateRam()
        this.lastUpdate = performance.now()
      }

      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
    }
    requestAnimationFrame(this.runCpu, 100)
  }

  triggerNMI = () => this.nmi = true
  onStart = () => {
    try {
      this.runCpu()
    } catch (err) {
      console.log("error in cpu :: ", err)
    }
  }

  onStepInto = () => {
    if (this.programCounter < 64 * 1024) {
      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
      if (this.nmi) {
        this.nmi = false
        this.controlunit.operations.stack.nmi()
        this.bus.ppu.updateScreen()
      }
      this.bus.debugger.update()
      this.bus.updateRam()
    }
  }

  fetch = () => this.register.instructionRegister = this.bus.read(this.programCounter++)
}

export { CPU }
