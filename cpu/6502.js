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

    this.irqVector = this.bus.cartridge.irqVector
    this.resetVector = this.bus.cartridge.resetVector
    this.nmiVector = this.bus.cartridge.nmiVector

    this.programCounter = this.resetVector
    console.log("reset, nmi", this.resetVector.toString("16"), this.nmiVector.toString("16"))
  }

  setBreakPoint = (breakPoint) => this.breakPoint = breakPoint
  runCpu = ({ cycle = 120_000 } = {}) => {
    for (let i = 0; i < cycle; i++) {
      if (this.nmi) {
        this.nmi = false
        this.controlunit.operations.stack.nmi()
      }

      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
    }
    // requestAnimationFrame(this.runCpu, 100)
  }

  triggerNMI = () => this.nmi = true
  onStart = () => {
    try {
      this.runCpu()
    } catch (err) {
      console.log("error in cpu :: ", err)
    }
  }

  clock = () => {
    this.fetch(); this.controlunit.decode(); this.controlunit.execute();
    if (this.nmi) {
      this.nmi = false
      this.controlunit.operations.stack.nmi()
    }
    try {
      return this.controlunit.operation?.cycles || 7
    } catch (err) {
      console.log(this)
      throw Error(err)
    }
  }

  fetch = () => this.register.instructionRegister = this.bus.read(this.programCounter++)
}

export { CPU }
