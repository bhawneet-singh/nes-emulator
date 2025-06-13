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
    if (bus)
      this.nmiVector = ((bus.read(0xfffb) << 8) | bus.read(0xfffa))
  }

  setBreakPoint = (breakPoint) => this.breakPoint = breakPoint
  runCpu = ({ cycle = 40_000 } = {}) => {
    let last = performance.now()
    for (let i = 0; i < cycle; i++) {
      if (this.programCounter === this.breakPoint)
        return this.bus.debugger.update()

      if (this.nmi) {
        this.nmi = false
        this.controlunit.operations.stack.nmi()
      }

      console.log(performance.now() - last)
      if ((performance.now() - last) > 50) {
        console.log("called")
        this.bus.debugger.update()
        this.bus.updateRam()
        last = performance.now()
      }

      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
    }
    setTimeout(this.runCpu, 50)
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
      }
      this.bus.debugger.update()
      this.bus.updateRam()
    }
  }

  fetch = () => this.register.instructionRegister = this.bus.read(this.programCounter++)
}

export { CPU }
