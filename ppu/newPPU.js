const nesMasterPalette = [
  "#7C7C7C", "#0000FC", "#0000BC", "#4428BC", "#940084", "#A80020", "#A81000", "#881400",
  "#503000", "#007800", "#006800", "#005800", "#004058", "#000000", "#000000", "#000000",
  "#BCBCBC", "#0078F8", "#0058F8", "#6844FC", "#D800CC", "#E40058", "#F83800", "#E45C10",
  "#AC7C00", "#00B800", "#00A800", "#00A844", "#008888", "#000000", "#000000", "#000000",
  "#F8F8F8", "#3CBCFC", "#6888FC", "#9878F8", "#F878F8", "#F85898", "#F87858", "#FCA044",
  "#F8B800", "#B8F818", "#58D854", "#58F898", "#00E8D8", "#787878", "#000000", "#000000",
  "#FCFCFC", "#A4E4FC", "#B8B8F8", "#D8B8F8", "#F8B8F8", "#F8A4C0", "#F0D0B0", "#FCE0A8",
  "#F8D878", "#D8F878", "#B8F8B8", "#B8F8D8", "#00FCFC", "#F8D8F8", "#000000", "#000000"
]

const config = {
  pixelSize: 1
}


const hexToRgb = h => {
  h = h.replace('#', '')
  if (h.length === 3) h = [...h].map(x => x + x).join('')
  const n = parseInt(h, 16)
  return { r: n >> 16 & 255, g: n >> 8 & 255, b: n & 255 }
}


const getIndexForAttribute = ({ row, col }) => {
  const colAttr = Math.ceil((col / 32) * 8)
  const rowAttr = Math.ceil((row / 32) * 8)

  const idx = (colAttr - 1) + ((rowAttr - 1) * 8)
  const subIndexCol = Math.round((col % 4) / 2)
  const subIndexRow = Math.round((row % 4) / 2)

  let shift = 0
  if (subIndexRow === 1)
    if (subIndexCol === 1)
      shift = 0
    else
      shift = 2
  else
    if (subIndexCol === 1)
      shift = 4
    else
      shift = 6

  return { idx, shift }
}

class PPU {
  ppuRegister = {
    0x2000: {
      value: 0,
      write: (value) => {
        this.ppuRegister[0x2000].value = value
        // console.log("value --> ", value.toString("16"))
      },
      read: () => {
        return this.ppuRegister[0x2000].value
      },
    },
    0x2001: { value: 0, write: 0, read: 0, write: () => { } },
    0x2002: {
      value: 0b0000_0000,
      write: 0,
      read: () => {
        const data = this.ppuRegister[0x2002].value
        this.ppuRegister[0x2002].value &= 0x0111_1111
        return data
      },
      write: () => { }
    },
    0x2003: { value: 0, write: 0, read: 0, write: () => { } },
    0x2004: { value: 0, write: 0, read: 0, write: () => { } },
    0x2005: {
      value: 0,
      write: 0,
      read: 0,
      write: (value) => {
        console.log("scorll", value.toString("16"))
      }
    },
    0x2006: {
      value: 0,
      idx: 0,
      write: (value) => {
        if (this.ppuRegister[0x2006].idx == 0) {
          this.ppuRegister[0x2006].value = (value << 8)
          this.ppuRegister[0x2006].idx = 1
        } else {
          this.ppuRegister[0x2006].value = (this.ppuRegister[0x2006].value | value)
          this.ppuRegister[0x2006].idx = 0
          // console.log("address written ", this.ppuRegister[0x2006].value.toString("16"))
          this.updateRegister()
        }
      },
      increament: () => {
        const downward = this.ppuRegister[0x2000].value & 0x04
        const value = this.ppuRegister[0x2006].value
        this.ppuRegister[0x2006].value += (downward ? 32 : 1)
        return value
      },
      read: 0,
    },
    0x2007: {
      value: 0, write: 0,
      read: () => {
        const address = this.ppuRegister[0x2006].increament()
        let data = this.ppuDataBuffer
        if (address <= 0x2000) {
          this.ppuDataBuffer = this.cartridge.chrRom[address]
        } else {
          data = this.ppuDataBuffer
        }
        return data
      },
      write: (value) => {
        if (this.ppuRegister[0x2006].value >= 0x3f00 && this.ppuRegister[0x2006].value <= 0x3f1f) {
          this.paletteMemory[this.ppuRegister[0x2006].increament() - 0x3f00] = value
          // console.log("writing at ", this.ppuRegister[0x2006].value.toString("16"), value.toString("16"))
          // console.log("palette index at ", (this.ppuRegister[0x2006].value - 0x3f00).toString("16"))
          this.updatePalettes()
          this.updateRegister()
        } else {
          this.nametables[this.ppuRegister[0x2006].increament() - 0x2000] = value
          this.updateRegister()
        }
      }
    },
  }

  updateRegister = () => {
    const downward = this.ppuRegister[0x2000].value & 0x02
    this.register.innerHTML = `
      <span>ppu address = ${this.getHexString(this.ppuRegister[0x2006].value, 2)}</span>
      <span>increament counter = ${downward ? 32 : 1}</span>
    `
  }

  updatePalettes = () => {
    this.pallateView.innerHTML = ""
    for (let i = 0; i < 4; i++) {
      const clone = this.palette.cloneNode(true)
      clone.children[0].textContent = this.paletteMemory[16].toString("16")
      clone.children[0].style.background = nesMasterPalette[this.paletteMemory[16]]
      for (let j = 1; j < 4; j++) {
        clone.children[j].textContent = this.paletteMemory[(i * 4) + j].toString("16")
        clone.children[j].style.background = nesMasterPalette[this.paletteMemory[(i * 4) + j]]
        this.pallateView.appendChild(clone)
      }
    }
  }

  constructor({ bus }) {
    this.bus = bus
    this.cartridge = this.bus.cartridge
    this.pallateView = document.querySelector(".pallate-memory")
    this.palette = this.pallateView.children[0].cloneNode(true)
    this.patternTables = document.querySelectorAll(".pattern-table")
    this.screen = document.querySelector("#crt-screen-surface")
    this.screenTwo = document.querySelector("#crt-screen-surface-secondary")
    this.ppuMemoryView = document.querySelector(".nes-ppu-ram")
    this.ppuMemoryRow = document.querySelector(".mem-ppu-table").cloneNode(true)
    this.register = document.querySelector("#ppu-register")
    this.patternTable = {
      left: {
        canvas: this.patternTables[0].children[0],
        ctx: this.patternTables[0].children[0].getContext("2d")
      },
      right: {
        canvas: this.patternTables[1].children[0],
        ctx: this.patternTables[1].children[0].getContext("2d")
      }
    }
    this.colorPallete = ["transparent", "red", "yellow", "green"]
    this.nametables = Array.from({ length: 1024 }, () => 0)
    this.paletteMemory = Array.from({ length: 32 }, () => 0)
    this.oamMemory = Array.from({ length: 256 }, () => 0)

    this.initPatternTable()
    this.initMainScreen()
  }

  initMainScreen = () => {
    this.crt = {
      ctx: this.screen.getContext("2d"),
      ctx2: this.screenTwo.getContext("2d"),
      canvas: this.screen
    }
    this.screen.width = (config.pixelSize * 8 * 32)
    this.screen.height = (config.pixelSize * 8 * 30)
    this.screen.style.width = (config.pixelSize * 8 * 32) + "px"
    this.screen.style.height = (config.pixelSize * 8 * 30) + "px"
    this.screen.style.border = "1px solid red"
    // this.screen.style.border = "1px solid red"

    this.screenTwo.width = (config.pixelSize * 8 * 32)
    this.screenTwo.height = (config.pixelSize * 8 * 30)
    this.screenTwo.style.width = (config.pixelSize * 8 * 32) + "px"
    this.screenTwo.style.height = (config.pixelSize * 8 * 30) + "px"
    this.ppuDataBuffer = 0

    this.frameBuffer = this.crt.ctx.createImageData(this.screen.width, this.screen.height)
    // this.screenTwo.style.border = "1px solid red"
    this.updateScreen()
  }

  updateScreen = () => {
    this.clear()
    // this.updatePPURam()
    // console.log("called")
    const data = this.frameBuffer.data
    for (let i = 0; i < 30; i++) {
      for (let j = 0; j < 32; j++) {
        const { idx, shift } = getIndexForAttribute({ row: i + 1, col: j + 1 })
        const paletteIdx = ((this.nametables[960 + idx] >>> shift) & 0b11)
        const activePalette = []
        activePalette.push(nesMasterPalette[this.paletteMemory[16]])
        for (let i = 1; i <= 3; i++) {
          activePalette.push(nesMasterPalette[this.paletteMemory[(paletteIdx * 4) + i]])
        }
        this.drawAt({ xPos: j, yPos: i, ctx: this.crt.ctx, tileIdx: this.nametables[(((i) * 32) + (5 + j))], colorPalette: activePalette, nametable: true })
        // this.drawAt({ xPos: 8 * j, yPos: 8 * i, ctx: this.crt.ctx2, tileIdx: this.nametables[1024 + ((i * 32) + j)], colorPalette: activePalette })
        // this.textAt({ xPos: 8 * j, yPos: 8 * i, text: this.nametables[(i * 32) + j]?.toString("16") || 0, ctx: this.crt.ctx })
      }
    }


    for (let i = 0; i < 256; i += 4) {
      if (this.oamMemory[i + 1]) {
        // this.ppuRegister[0x2002].value = 0b1011_1111
        this.ppuRegister[0x2002].value = (this.ppuRegister[0x2002].value | 0b0100_0000)
        // console.log("value", this.ppuRegister[0x2002].value.toString("16"))
        // console.log("y: ", this.oamMemory[i + 0])
        // console.log("idx: ", this.oamMemory[i + 1])
        // console.log("attribute: ", this.oamMemory[i + 2])
        // console.log("x: ", this.oamMemory[i + 3])
      }
    }

    this.crt.ctx.putImageData(this.frameBuffer, 0, 0)
    this.ppuRegister[0x2002].value = (this.ppuRegister[0x2002].value | 0b1000_0000)
    if (this.ppuRegister[0x2000].value & 0b1000_0000)
      this.bus.cpu.triggerNMI()
    requestAnimationFrame(this.updateScreen)
  }

  getHexString = (number, digit = 4) => {
    return "0x" + number.toString("16").padStart(digit, "0");
  }

  updatePPURam = () => {
    let i = 0
    this.ppuMemoryView.innerHTML = ""
    this.ppuMemoryView.appendChild(this.ppuMemoryRow)
    while (i < 1024) {
      const clone = this.ppuMemoryRow.cloneNode(true)
      clone.children[0].textContent = this.getHexString(0x2000 + i)
      for (let j = 0; j < 16; j++, i++) {
        clone.children[j + 1].textContent = this.nametables[i].toString("16")
      }
      this.ppuMemoryView.appendChild(clone)
    }
  }


  clear = () => {
    this.crt.ctx.clearRect(0, 0, this.crt.canvas.width, this.crt.canvas.height);
  }

  textAt({ xPos, yPos, ctx, text }) {
    ctx.font = "12px Arial"
    ctx.fillStyle = "#ff0000"
    ctx.fillText(text, (xPos * config.pixelSize) + 4, (yPos * config.pixelSize) + 14)
  }

  initPatternTable() {

    // return this.drawAtNameTableIdx({ nametableIdx: 32, tileIdx: 0xfe })
    // preview
    for (let i = 0; i < 128; i++) {
      this.drawLine({ line: i, ctx: this.patternTable.left.ctx })
    }
    for (let i = 128; i < 256; i++) {
      this.drawLine({ line: i, ctx: this.patternTable.right.ctx, offset: -128 })
    }
  }

  drawAtNameTableIdx({ nametableIdx, tileIdx }) {
    const xPos = (nametableIdx % 32) * 8
    const yPos = parseInt(nametableIdx / 32) * 8
    console.log("y post -->", yPos, xPos)
    this.drawAt({ xPos, yPos, tileIdx })
  }

  drawAt({ xPos, yPos, tileIdx, ctx = this.patternTable.left.ctx, colorPalette = this.colorPallete }) {
    const idx = 4096 + (tileIdx * 16)

    const width = 4 * ctx.canvas.width
    const data = this.frameBuffer.data

    const ax = xPos * 8
    const ay = yPos * 8

    for (let i = idx; i < (idx + 8); i++) {
      const firstPlane = this.cartridge.chrRom[i]
      const secondPlane = this.cartridge.chrRom[i + 8]
      for (let j = 0; j < 8; j++) {
        const firstBit = ((firstPlane >>> (7 - j)) & 0x1)
        const secondBit = ((secondPlane >>> (7 - j)) & 0x1)
        const colorValue = ((secondBit << 1) | firstBit)
        const color = colorPalette[colorValue]
        const rgb = hexToRgb(color)

        const li = (((ay + (i - idx)) * width) + ((ax + j) * 4))
        data[li] = rgb.r
        data[li + 1] = rgb.g
        data[li + 2] = rgb.b
        data[li + 3] = 255
        // this.pixel({
        //   color: colorPalette[colorValue],
        //   ctx,
        //   x: xPos + j,
        //   y: yPos + (i - idx)
        // })
      }
    }
  }

  getSprite(tileIdx = 0) {
    const idx = tileIdx * 16
    for (let i = idx; i < (idx + 8); i++) {
      const firstPlane = this.cartridge.chrRom[i]
      const secondPlane = this.cartridge.chrRom[i + 8]
      for (let j = 0; j < 8; j++) {
        const firstBit = ((firstPlane >>> (7 - j)) & 0x1)
        const secondBit = ((secondPlane >>> (7 - j)) & 0x1)
        const colorValue = ((secondBit << 1) | firstBit)
        this.pixel({
          color: this.colorPallete[colorValue],
          ctx: this.patternTable.left.ctx,
          x: j,
          y: i - idx
        })
      }
    }
  }

  drawSprite() {
    for (let i = 0; i < 8; i++) {
      const firstPlane = this.cartridge.chrRom[i]
      const secondPlane = this.cartridge.chrRom[i + 8]
      for (let j = 0; j < 8; j++) {
        const firstBit = ((firstPlane >>> (7 - j)) & 0x1)
        const secondBit = ((secondPlane >>> (7 - j)) & 0x1)
        const colorValue = ((secondBit << 1) | firstBit)
        this.pixel({
          color: this.colorPallete[colorValue],
          ctx: this.patternTable.left.ctx,
          x: j,
          y: i
        })
      }
    }
  }

  drawLine({ line = 0, ctx, offset = 0 }) {
    for (let i = 0; i < 16; i++) {
      const lineIdx = (((256 * parseInt((line / 8))) + (line % 8)))
      const idx = ((i * 16) + lineIdx)
      const firstPlane = this.cartridge.chrRom[idx]
      const secondPlane = this.cartridge.chrRom[idx + 8]
      for (let j = 0; j < 8; j++) {
        const firstBit = ((firstPlane >>> (7 - j)) & 0x1)
        const secondBit = ((secondPlane >>> (7 - j)) & 0x1)
        const colorValue = ((secondBit << 1) | firstBit)
        return
        this.pixel({
          color: this.colorPallete[colorValue],
          ctx,
          x: (i * 8) + j,
          y: offset + line
        })
      }
    }
  }

  // pixel({ ctx, x, y, color }) {
  //   const pixelSize = 3.1
  //   // const pixelSize = 10
  //   ctx.fillStyle = color
  //   ctx.strokeStyle = color
  //   ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize)
  //   ctx.strokeRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize)
  // }


  pixel({ ctx, x, y, color }) {
    const ax = x * 8
    const ay = y * 8
    const width = 4 * ctx.canvas.width
    const data = this.frameBuffer.data
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const idx = (((ay + i) * width) + ((ax + j) * 4))
        data[idx] = color.r
        data[idx + 1] = color.g
        data[idx + 2] = color.b
        data[idx + 3] = 255
      }
    }
  }

  read(address) {
    return this.ppuRegister[address]?.read ? this.ppuRegister[address].read() : this.ppuRegister[address].value
  }

  write(address, value) {
    this.ppuRegister[address].write(value)
    // this.ppuRegister[address].value = value
  }

  dma(address, value) {
    // console.log("DMA initiated at ", address.toString("16"), value.toString("16"))
    const pageLocation = (value << 8)
    for (let i = 0; i < 256; i++) {
      const data = this.bus.read(pageLocation + i)
      this.oamMemory[i] = data
    }

    // for (let i = 0; i < 256; i += 4) {
    //   if (this.oamMemory[i + 1]) {
    //     // this.ppuRegister[0x2002].value = 0b1011_1111
    //     this.ppuRegister[0x2002].value = (this.ppuRegister[0x2002].value | 0b0100_0000)
    //     console.log("value", this.ppuRegister[0x2002].value.toString("16"))
    //     console.log("y: ", this.oamMemory[i + 0])
    //     console.log("idx: ", this.oamMemory[i + 1])
    //     console.log("attribute: ", this.oamMemory[i + 2])
    //     console.log("x: ", this.oamMemory[i + 3])
    //   }
    // }
  }
}

export default PPU
