import { CPU } from "../cpu/6502.js"

class Debugger {
  constructor({ nes, prgRom }) {
    this.flags = document.querySelector("#flags")
    this.register = document.querySelector("#register")
    this.programData = document.querySelector("#program-data")
    this.instruction = this.programData.querySelector(".instruction")
    this.stepInto = document.querySelector("#step-into-btn")
    this.startBtn = document.querySelector("#start-program")
    this.nmiBtn = document.querySelector("#nmi-btn")
    this.nes = nes
    this.prgRom = prgRom
    this.cpu = new CPU({})

    this.initProgram()
    this.initUpdateListener()
  }

  getHexString = (number, digit = 4) => {
    return "0x" + number.toString("16").padStart(digit, "0");
  }

  initProgram = () => {
    this.stepInto.onclick = this.onStepInto
    this.startBtn.onclick = this.onStart
    this.nmiBtn.onclick = this.onNmi

    for (let i = 0x8000; i < 0xFFFF;) {
      const idx = i - 0x8000
      const opcode = this.prgRom[idx]
      const operation = this.cpu.opcodes[opcode >>> 4][opcode & 0x0f]
      let value = 0
      if (operation?.length == 2) {
        value = this.prgRom[idx + 1]
      } else if (operation?.length > 2) {
        const low = this.prgRom[idx + 1]
        const high = this.prgRom[idx + 2]
        value = ((high << 8) | low)
      }

      const operand = operation?.length !== 1 ? this.getHexString(value || 0, value > 256 ? 4 : 2) : ""
      const instructionRow = this.instruction.cloneNode(true)
      instructionRow.setAttribute("id", "line" + i)
      instructionRow.children[0].onclick = this.setBreakPoint
      instructionRow.children[2].textContent = this.getHexString(i)
      instructionRow.children[3].textContent = `${operation?.name || "???"} ${operand}`
      instructionRow.children[4].textContent = `${operation?.type || "???"}`
      this.programData.appendChild(instructionRow)
      i += (operation?.length || 1)
    }
    this.update(this.cpu)
  }

  setBreakPoint = (event) => {
    if (this.breakPointTarget)
      this.breakPointTarget.style.background = "transparent"
    this.breakPointTarget = event.target
    this.breakPoint = this.breakPointTarget.parentNode.children[2].textContent
    this.breakPointTarget.style.background = "red"
    this.nes.postMessage({ action: "debug", service: "setBreakPoint", breakPoint: this.breakPoint })
  }

  onStepInto = () => {
    this.nes.postMessage({ action: "debug", service: "onStepInto" })
  }

  onStart = () => {
    this.nes.postMessage({ action: "debug", service: "onStart" })
  }

  updateProgramCounter = (programCounter) => {
    if (this.programCounter)
      this.programCounter.remove()
    this.programCounter = document.createElement("i")
    this.programCounter.className = "fa-solid fa-play program-counter"
    const instruction = this.programData.querySelector("#line" + programCounter)
    instruction.children[1].appendChild(this.programCounter)
    const container = instruction.parentNode
    const element = instruction
    if (container && element) {
      const elemPos = element.offsetTop - container.offsetTop
      container.scrollTo({ top: elemPos - 200, behavior: "smooth" })
    }
  }

  update = async (cpu) => {
    this.flags.innerHTML = `${Object.entries(cpu.flags).map(([key, value]) => `<span style="color:${value && 'red'}">${key}</span>`).join("  ")}`
    this.register.innerHTML = `<span>A = ${this.getHexString(cpu.register.A, 2)}</span><span>X = ${this.getHexString(cpu.register.X, 2)}</span><span>Y = ${this.getHexString(cpu.register.Y, 2)}</span><span>PC = ${this.getHexString(cpu.programCounter)}</span> <span>SP = ${this.getHexString(cpu.stackPointer, 2)}</span>`
    this.updateProgramCounter(cpu.programCounter)
  }

  initUpdateListener = () => {
    this.nes.addEventListener("message", (e) => {
      this.update(e.data)
    })
  }

  onNmi = () => {
    this.nes.postMessage({ action: "debug", service: "onNmi" })
  }
}

export default Debugger
