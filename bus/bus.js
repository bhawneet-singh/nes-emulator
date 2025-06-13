import { Cartridge } from "../cartridge/cartridge.js"
import { CPU } from "../cpu/6502.js"
import Debugger from "../debugger/debugger.js"
import PPU from "../ppu/ppu.js"

class Bus {
  constructor({ cartridge }) {
    this.cartridge = new Cartridge({ buffer: cartridge })
    this.ram = new Uint8Array(2 * 1024).fill(0)

    this.cpu = new CPU({ bus: this })
    this.ppu = new PPU({ bus: this })
    this.debugger = new Debugger({ bus: this })
    // const resetVector = ((this.read(0xfffd) << 8) | this.read(0xfffc))
    // const nmi = ((this.read(0xfffb) << 8) | this.read(0xfffa))
    // console.log(nmi.toString("16"))
  }

  read = (address) => {
    if (address >= 0x0000 && address <= 0x0800) {
      // console.log("trying to access ", address.toString("16"))
      return this.ram[address]
    }

    if (address >= 2000 && address <= 0x2007) {
      // console.log("trying to access ", address.toString("16"))
      return this.ppu.read(address)
    }

    if (address >= 0x8000 && address <= 0xFFFF) {
      return this.cartridge.prgRom[address - 0x8000]
    }

    // console.log("trying to access ", address.toString("16"))
    return 0
  }

  write = (address, value) => {
    // console.log(value.toString("16"), "data written at", address.toString("16"))
    if (address >= 0x0000 && address <= 0x0800) {
      this.ram[address] = value
    } else if (address >= 2000 && address <= 0x2007) {
      // console.log("trying to access ", address.toString("16"))
      this.ppu.write(address, value)
    }
  }

  getHexString = (number, digit = 4) => {
    return "0x" + number.toString("16").padStart(digit, "0");
  }
}

export { Bus }
