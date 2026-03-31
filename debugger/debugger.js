
const masterPalette = [
  { r: 124, g: 124, b: 124 }, { r: 0, g: 0, b: 252 }, { r: 0, g: 0, b: 188 }, { r: 68, g: 40, b: 188 },
  { r: 148, g: 0, b: 132 }, { r: 168, g: 0, b: 32 }, { r: 168, g: 16, b: 0 }, { r: 136, g: 20, b: 0 },
  { r: 80, g: 48, b: 0 }, { r: 0, g: 120, b: 0 }, { r: 0, g: 104, b: 0 }, { r: 0, g: 88, b: 0 },
  { r: 0, g: 64, b: 88 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 },
  { r: 188, g: 188, b: 188 }, { r: 0, g: 120, b: 248 }, { r: 0, g: 88, b: 248 }, { r: 104, g: 68, b: 252 },
  { r: 216, g: 0, b: 204 }, { r: 228, g: 0, b: 88 }, { r: 248, g: 56, b: 0 }, { r: 228, g: 92, b: 16 },
  { r: 172, g: 124, b: 0 }, { r: 0, g: 184, b: 0 }, { r: 0, g: 168, b: 0 }, { r: 0, g: 168, b: 68 },
  { r: 0, g: 136, b: 136 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 },
  { r: 248, g: 248, b: 248 }, { r: 60, g: 188, b: 252 }, { r: 104, g: 136, b: 252 }, { r: 152, g: 120, b: 248 },
  { r: 248, g: 120, b: 248 }, { r: 248, g: 88, b: 152 }, { r: 248, g: 120, b: 88 }, { r: 252, g: 160, b: 68 },
  { r: 248, g: 184, b: 0 }, { r: 184, g: 248, b: 24 }, { r: 88, g: 216, b: 84 }, { r: 88, g: 248, b: 152 },
  { r: 0, g: 232, b: 216 }, { r: 120, g: 120, b: 120 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 },
  { r: 252, g: 252, b: 252 }, { r: 164, g: 228, b: 252 }, { r: 184, g: 184, b: 248 }, { r: 216, g: 184, b: 248 },
  { r: 248, g: 184, b: 248 }, { r: 248, g: 164, b: 192 }, { r: 240, g: 208, b: 176 }, { r: 252, g: 224, b: 168 },
  { r: 248, g: 216, b: 120 }, { r: 216, g: 248, b: 120 }, { r: 184, g: 248, b: 184 }, { r: 184, g: 248, b: 216 },
  { r: 0, g: 252, b: 252 }, { r: 248, g: 216, b: 248 }, { r: 0, g: 0, b: 0 }, { r: 0, g: 0, b: 0 }
]

class ThreadCommunicator {
  controller = {
    "a": false,
    "s": false,
    "d": false,
    "f": false,
    "ArrowUp": false,
    "ArrowDown": false,
    "ArrowLeft": false,
    "ArrowRight": false
  }
  constructor({ worker, bus, writeRegister, ppuMemory }) {
    this.worker = worker
    this.registers = document.querySelector(".registers")
    this.flags = document.querySelector(".flags")

    //NOTE: for debug purpose only
    this.programData = document.querySelector(".program-data")
    this.instruction = this.programData.querySelector(".instruction")
    this.bus = bus
    this.prgRom = this.bus.cartridge.prgRom
    this.cpuClone = this.bus.cpu
    this.memoryViewer = document.querySelector(".nes-ram")
    // this.memoryRow = document.querySelector(".mem-table").cloneNode(true)
    this.cycles = document.querySelector(".cycles")
    this.sprites = document.querySelector(".sprites")

    this.nesDisplay = document.querySelector(".nes-display")

    this.sharedBuffer = new Uint8ClampedArray(ppuMemory)
    this.framebuffer = new Uint8ClampedArray(this.sharedBuffer.length)

    this.writeRegister = writeRegister

    this.initEvent()
    // this.initProgram()
    this.initDisplay()
    this.initController()
  }

  initController() {
    window.addEventListener("keydown", (e) => {
      e.preventDefault()
      if (this.controller[e.key] === false) {
        this.controller[e.key] = true
        this.worker.postMessage({ controller: true, data: Object.values(this.controller) })
      }
    })
    window.addEventListener("keyup", (e) => {
      e.preventDefault()
      if (this.controller[e.key] === true) {
        this.controller[e.key] = false
        this.worker.postMessage({ controller: true, data: Object.values(this.controller) })
      }
    })
  }

  initDisplay() {
    this.ctx = this.nesDisplay.getContext("2d")
    this.nesDisplay.width = 8 * 32
    this.nesDisplay.height = 8 * 30
    this.displayImage()
  }

  displayImage = () => {
    this.framebuffer.set(this.sharedBuffer)
    this.ctx.putImageData(new ImageData(this.framebuffer, 256, 240), 0, 0)
    requestAnimationFrame(this.displayImage)
  }

  initProgram() {
    for (let i = 0x8000; i < 0xffff;) {
      const idx = i - 0x8000
      const opcode = this.prgRom[idx]
      const operation = this.cpuClone.opcodes[opcode >>> 4][opcode & 0x0f]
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
      instructionRow.onclick = () => this.setBreakPoint(instructionRow)
      instructionRow.children[2].textContent = this.getHexString(i)
      instructionRow.children[3].textContent = `${operation?.name || "???"} ${operand}`
      instructionRow.children[4].textContent = `${operation?.type || "???"}`
      this.programData.appendChild(instructionRow)
      i += (operation?.length || 1)
    }
  }


  setBreakPoint = (target) => {
    if (this.stopAddressElement)
      this.stopAddressElement.style.background = "transparent"
    target.style.background = "rgb(255,255,255,0.5)"
    this.stopAddressElement = target
    this.stopAddress = parseInt(target.children[2].textContent)
  }

  palette = (data) => {
    let palette = `
      <div style="display:grid;grid-template-columns:repeat(16,40px); width:100%">
    `
    for (let i = 0; i < 32; i++) {
      const color = masterPalette[data[i]]
      palette += `
        <div style='min-height:40px;min-width:40px;background:rgb(${color.r},${color.g},${color.b})'></div>
      `
    }
    palette += `</div>`
    this.registers.innerHTML = palette
  }

  initEvent() {
    this.worker.addEventListener("message", (event) => {
      const message = event.data
      this[message.type] && this[message.type](message.data)
    })
  }

  cpu(data) {
    this.flags.innerHTML = `${Object.entries(data.flags).map(([key, value]) => `<span style="color:${value && 'red'}">${key}</span>`).join("  ")}`
    this.registers.innerHTML = `
      <div style="display:flex;flex-direction:column; width:100%">
        <div style="display:flex;justify-content:space-between">
          <span>A : ${this.getHexString(data.registers.A, 2)}</span>
          <span>X : ${this.getHexString(data.registers.X, 2)}</span>
          <span>Y : ${this.getHexString(data.registers.Y, 2)}</span>
        </div>
        <br>
        <div style="display:flex; justify-content:space-between ">
          <span>Program Counter : ${this.getHexString(data.programCounter)}</span> 
          <span>Stack Pointer : ${this.getHexString(data.stackPointer, 2)}</span>
        </div>

      </div>
    `
    this.cycles.innerHTML = `CPU CYCLES : ${data.cycles}`
    this.updateProgramCounter(data.programCounter)
  }

  htmlToNodes(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html.trim(); // trim avoids stray text nodes
    // returns a DocumentFragment — safe to insert
    return tpl.content;
  }

  oam = (data) => {
    this.sprites.innerHTML = ""
    for (let i = 0; i < 64; i++) {
      this.sprites.appendChild(this.htmlToNodes(`
        <div>
          y : ${data[i].toString("16")}, x: ${data[i + 3].toString("16")}, idx: ${data[i + 1].toString("16")}, attr: ${data[i + 2].toString("16")}
        </div>`
      ))
    }
  }

  apu = (data) => {
    this.writeRegister(data)
  }

  // ram = (data) => {
  //   const ram = data.ram
  //   let i = 0
  //   this.memoryViewer.innerHTML = ""
  //   this.memoryViewer.appendChild(this.memoryRow)
  //   while (i < ram.length) {
  //     const clone = this.memoryRow.cloneNode(true)
  //     clone.children[0].textContent = this.getHexString(i)
  //     for (let j = 0; j < 16; j++, i++) {
  //       clone.children[j + 1].textContent = ram[i].toString("16")
  //     }
  //
  //     this.memoryViewer.appendChild(clone)
  //   }
  // }

  // display = (data) => {
  //   this.ctx.putImageData(new ImageData(data, 256, 240), 0, 0)
  // }

  updateProgramCounter(programCounter) {
    this.programData.innerHTML = ""
    for (let i = programCounter; i < programCounter + 1;) {
      const idx = i - programCounter
      const opcode = this.prgRom[idx]
      const operation = this.cpuClone.opcodes[opcode >>> 4][opcode & 0x0f]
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
      instructionRow.onclick = () => this.setBreakPoint(instructionRow)
      instructionRow.children[2].textContent = this.getHexString(i)
      instructionRow.children[3].textContent = `${operation?.name || "???"} ${operand}`
      instructionRow.children[4].textContent = `${operation?.type || "???"}`
      this.programData.appendChild(instructionRow)
      i += (operation?.length || 1)
    }
    return
    if (this.programCounter)
      this.programCounter.remove()
    this.programCounter = document.createElement("div")
    this.programCounter.textContent = "*"
    const instruction = this.programData.querySelector("#line" + programCounter)
    instruction.children[1].appendChild(this.programCounter)
    const container = instruction.parentNode
    const element = instruction
    if (container && element) {
      const elemPos = element.offsetTop - container.offsetTop
      container.scrollTo({ top: elemPos - 200, behavior: "smooth" })
    }
  }

  getHexString = (number = "", digit = 4) => {
    return "0x" + number.toString("16").padStart(digit, "0");
  }
}


export default ThreadCommunicator
