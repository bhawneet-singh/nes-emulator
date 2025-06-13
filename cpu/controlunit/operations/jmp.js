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
    let operand = this.cpu.bus.read(address)
    this.cpu.programCounter = operand
  }
}

export { JMP }
