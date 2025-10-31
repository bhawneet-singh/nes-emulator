class RomReader extends DataView {
  constructor({ buffer }) {
    super(buffer)
    this.name = new TextDecoder().decode(new Uint8Array(this.buffer).slice(0, 3))
    this.prgRomBanks = this.getUint8(4)
    this.chrRomBanks = this.getUint8(5)
    this.ctrlByteOne = this.getUint8(6)
    this.ctrlByteTwo = this.getUint8(7)
    this.prgRamSize = this.getUint8(8) || 1
    this.prgRomSize = this.prgRomBanks * 16 * 1024
    this.chrRomSize = this.chrRomBanks * 8 * 1024
    this.trainer = (this.ctrlByteOne & 0x40)
    this.prgStart = (this.trainer ? 512 : 16)
    this.prgEnd = (this.prgStart + this.prgRomSize)
    this.chrStart = this.prgEnd
    this.chrEnd = (this.chrStart + this.chrRomSize)

    console.log("df", this.prgRomSize.toString("16"))
  }

  get prgData() {
    return new Uint8Array(this.buffer).slice(this.prgStart, this.prgEnd)
  }

  get chrData() {
    return new Uint8Array(this.buffer).slice(this.chrStart, this.chrEnd)
  }
}

class Cartridge {
  constructor({ buffer }) {
    const romReader = new RomReader({ buffer })
    if (romReader.name !== "NES") {
      throw Error("Unkown File Format")
    }

    // this.prgRom = [...testProgram.ldaAbsolute, ...testProgram.andImmidiate]
    this.prgRom = romReader.prgData
    this.chrRom = romReader.chrData

    console.log(this.prgRom[1].toString("16"))
  }
}

export { Cartridge }
