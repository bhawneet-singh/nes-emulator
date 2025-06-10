class PPU {
  ppuRegister = {
    0x2000: { value: 0, write: 0, read: 0 },
    0x2001: { value: 0, write: 0, read: 0 },
    0x2002: { value: 0x80, write: 0, read: 0 },
    0x2003: { value: 0, write: 0, read: 0 },
    0x2004: { value: 0, write: 0, read: 0 },
    0x2005: { value: 0, write: 0, read: 0 },
    0x2006: { value: 0, write: 0, read: 0 },
    0x2007: { value: 0, write: 0, read: 0 },
  }

  constructor({ bus }) {
    this.bus = bus
    this.cartridge = this.bus.cartridge
  }

  read = (address) => {
    return this.ppuRegister[address].value
  }

  write = (address, value) => {
    // console.log("write", address.toString("16"), value.toString("16"))
    this.ppuRegister[address].value = value
  }
}

export default PPU
