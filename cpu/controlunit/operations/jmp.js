import { Operation } from "./operation.js"

class JMP extends Operation {
  constructor({ cpu }) {
    super({ cpu })
  }

  absolute = () => {
    const low = this.cpu.bus.read(this.cpu.programCounter++)
    const high = this.cpu.bus.read(this.cpu.programCounter++)
    const address = (high << 8) | low
    this.cpu.programCounter = address
  }

  indirect = () => {
    const low = this.cpu.bus.read(this.cpu.programCounter++)
    const high = this.cpu.bus.read(this.cpu.programCounter++)
    const address = (high << 8) | low
    let operandLow = this.cpu.bus.read(address)
    let operandHigh = this.cpu.bus.read(address + 1)
    this.cpu.programCounter = (operandHigh << 8) | operandLow
  }
}

export { JMP }
