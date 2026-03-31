class LoopyRegister {
  coarseX = 0
  coarseY = 0
  fineX = 0
  fineY = 0
  nametable = 0

  getAddress() {
    const low = (((this.coarseY << 5) | this.coarseX) & 0xf)
    const high = (((this.nametable << 5) | (this.fineX << 7) | (this.coarseY >>> 3)) & 0xf)
    return (high << 8) | low
  }

  equal(register) {
    this.coarseX = register.coarseX
    this.coarseY = register.coarseY
    this.fineX = register.fineX
    this.fineY = register.fineY
    this.nametable = register.nametable
  }
}


const lp = new LoopyRegister()

lp.coarseY = 0x08

console.log("hello world", lp.getAddress().toString("16"))
