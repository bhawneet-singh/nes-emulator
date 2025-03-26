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
    this.receiveSignal()
    this.nmi = [true]
    if (bus)
      this.nmiVector = ((bus.read(0xfffb) << 8) | bus.read(0xfffa))
  }

  setBreakPoint(data) {
    this.breakPoint = parseInt(data.breakPoint)
  }

  onStart() {
    // if (!this.breakPoint)
    //   return alert("no break point")
    this.last = performance.now()
    this.start = performance.now()
    this.nmi = []

    setInterval(() => {
      console.log("puse")
      this.nmi.push(true)
    }, 500)
    let i = 0

    try {
      while (this.programCounter < 64 * 1024) {
        // if (i === 1000_000) {
        //   console.log(performance.now() - start)
        //   debugMessage(this)
        //   break
        // }
        this.fetch(); this.controlunit.decode(); this.controlunit.execute();
        if (nmi.pop()) {
          console.log("int", nmi)
          this.cpu.controlunit.operations.stack.nmi()
        }
        if ((performance.now() - last) > 200) {
          debugMessage(this)
          last = performance.now()
        }
        i++
      }
    } catch (err) {
      console.log(err, this.cpu)
    }
  }

  onStepInto() {
    if (this.programCounter < 64 * 1024) {
      this.fetch(); this.controlunit.decode(); this.controlunit.execute();
      this.nmi.pop() && this.controlunit.operations.stack.nmi()
      debugMessage(this);
    }
  }

  fetch() {
    this.register.instructionRegister = this.bus.read(this.programCounter++)
  }

  receiveSignal() {
    addEventListener("message", (e) => {
      if (e.data.action === "debug") {
        this[e.data.service](e.data)
      }
    })
  }
}

export { CPU }
