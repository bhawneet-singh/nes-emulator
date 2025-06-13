import { ControlUnit } from "./controlunit/controlunit.js"

const debugMessage = async (cpu) => {
  postMessage({
    type: "debug",
    programCounter: cpu.programCounter,
    stackPointer: cpu.stackPointer,
    flags: cpu.flags,
    register: cpu.register
  })
}

class CPU {
  constructor({ bus, nmi }) {
    this.bus = bus
    this.nmi = nmi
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
    this.receiveSignal()
    if (bus)
      this.nmiVector = ((bus.read(0xfffb) << 8) | bus.read(0xfffa))
  }

  setBreakPoint = (data) => {
    this.breakPoint = parseInt(data.breakPoint)
  }

  onStart = () => {
    if (!this.breakPoint)
      return console.log("no break point")
    let last = performance.now()
    let start = performance.now()
    let i = 0
    try {
      while (this.programCounter < 64 * 1024) {
        if (i > 1000_000) {
          console.log(this)
          debugMessage(this)
          break
        }
        // if (this.programCounter === this.breakPoint) {
        //   console.log(performance.now() - start)
        //   console.log(this)
        //   debugMessage(this)
        //   break
        // }
        this.fetch(); this.controlunit.decode(); this.controlunit.execute();
        // if ((performance.now() - last) > 200) {
        //   debugMessage(this)
        //   last = performance.now()
        // }
        i++
      }
    } catch (err) {
      console.log(err, this.cpu)
    }
  }

  onStepInto = () => {
    if (this.programCounter < 64 * 1024) {
      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
      this.nmi.pop() && this.controlunit.operations.stack.nmi()
      console.log(this.bus.ram)
      debugMessage(this);
    }
  }

  onNmi = () => {
    this.nmi.push(true)
  }

  fetch = () => {
    this.register.instructionRegister = this.bus.read(this.programCounter++)
  }

  receiveSignal = () => {
    addEventListener("message", (e) => {
      if (e.data.action === "debug") {
        this[e.data.service](e.data)
      }
    })
  }
}

export { CPU }
