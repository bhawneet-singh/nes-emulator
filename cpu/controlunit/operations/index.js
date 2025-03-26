import { ADC } from "./adc.js"
import { AND } from "./and.js"
import { ASL } from "./asl.js"
import { BIT } from "./bit.js"
import { Branch } from "./branch.js"
import { CMP } from "./cmp.js"
import { CPX } from "./cpx.js"
import { CPY } from "./cpy.js"
import { DEC } from "./dec.js"
import { EOR } from "./eor.js"
import { Flags } from "./flags.js"
import { INC } from "./inc.js"
import { JMP } from "./jmp.js"
import { LDA } from "./lda.js"
import { LDX } from "./ldx.js"
import { LDY } from "./ldy.js"
import { LSR } from "./lsr.js"
import { ORA } from "./ora.js"
import { ROL } from "./rol.js"
import { ROR } from "./ror.js"
import { SBC } from "./sbc.js"
import { STA } from "./sta.js"
import { Stack } from "./stack.js"
import { STX } from "./stx.js"
import { STY } from "./sty.js"
import { Transfer } from "./transfer.js"


class Operations {
  constructor({ cpu }) {
    this.cpu = cpu
    this.lda = new LDA({ cpu })
    this.ldx = new LDX({ cpu })
    this.ldy = new LDY({ cpu })
    this.and = new AND({ cpu })
    this.asl = new ASL({ cpu })
    this.lsr = new LSR({ cpu })
    this.cmp = new CMP({ cpu })
    this.cpy = new CPY({ cpu })
    this.cpx = new CPX({ cpu })
    this.dec = new DEC({ cpu })
    this.inc = new INC({ cpu })
    this.eor = new EOR({ cpu })
    this.jmp = new JMP({ cpu })
    this.ora = new ORA({ cpu })
    this.sta = new STA({ cpu })
    this.stx = new STX({ cpu })
    this.sty = new STY({ cpu })
    this.adc = new ADC({ cpu })
    this.sbc = new SBC({ cpu })
    this.rol = new ROL({ cpu })
    this.ror = new ROR({ cpu })
    this.bit = new BIT({ cpu })

    this.branch = new Branch({ cpu })
    this.flags = new Flags({ cpu })
    this.transfer = new Transfer({ cpu })
    this.stack = new Stack({ cpu })
  }

  getOpcode() {
    const noimp = () => console.log("Instruction not Implementated")
    return {
      LOG_TST: { name: "???", type: "implied", cycles: 1, length: 1, exec: () => console.log("no instruction") },
      //ADC
      ADC_IMM: { name: "ADC", type: "immediate", cycles: 2, length: 2, exec: this.adc.immediate.bind(this.adc) },
      ADC_ZRO: { name: "ADC", type: "zeropage", cycles: 3, length: 2, exec: this.adc.zeropage.bind(this.adc) },
      ADC_ZPX: { name: "ADC", type: "zeropage,x", cycles: 4, length: 2, exec: this.adc.zeropagex.bind(this.adc) },
      ADC_ABS: { name: "ADC", type: "absolute", cycles: 4, length: 3, exec: this.adc.absolute.bind(this.adc) },
      ADC_ABX: { name: "ADC", type: "absolute,x", cycles: 4, length: 3, exec: this.adc.absolutex.bind(this.adc) },
      ADC_ABY: { name: "ADC", type: "absolute,y", cycles: 4, length: 3, exec: this.adc.absolutey.bind(this.adc) },
      ADC_IDX: { name: "ADC", type: "indirect,x", cycles: 6, length: 2, exec: this.adc.indirectx.bind(this.adc) },
      ADC_IDY: { name: "ADC", type: "indirect,y", cycles: 5, length: 2, exec: this.adc.indirecty.bind(this.adc) },

      //AND
      AND_IMM: { name: "AND", type: "immediate", cycles: 2, length: 2, exec: this.and.immediate.bind(this.and) },
      AND_ZRO: { name: "AND", type: "zeropage", cycles: 3, length: 2, exec: this.and.zeropage.bind(this.and) },
      AND_ZPX: { name: "AND", type: "zeropage,x", cycles: 4, length: 2, exec: this.and.zeropagex.bind(this.and) },
      AND_ABS: { name: "AND", type: "absolute", cycles: 4, length: 3, exec: this.and.absolute.bind(this.and) },
      AND_ABX: { name: "AND", type: "absolute,x", cycles: 4, length: 3, exec: this.and.absolutex.bind(this.and) },
      AND_ABY: { name: "AND", type: "absolute,y", cycles: 4, length: 3, exec: this.and.absolutey.bind(this.and) },
      AND_IDX: { name: "AND", type: "indirect,x", cycles: 6, length: 2, exec: this.and.indirectx.bind(this.and) },
      AND_IDY: { name: "AND", type: "indirect,y", cycles: 5, length: 2, exec: this.and.indirecty.bind(this.and) },

      //ASL
      ASL_ACC: { name: "ASL", type: "accumulator", cycles: 2, length: 1, exec: this.asl.accumulator.bind(this.asl) },
      ASL_ZRO: { name: "ASL", type: "zeropage", cycles: 5, length: 2, exec: this.asl.zeropage.bind(this.asl) },
      ASL_ZPX: { name: "ASL", type: "zeropage,x", cycles: 6, length: 2, exec: this.asl.zeropagex.bind(this.asl) },
      ASL_ABS: { name: "ASL", type: "absolute", cycles: 6, length: 3, exec: this.asl.absolute.bind(this.asl) },
      ASL_ABX: { name: "ASL", type: "absolute,x", cycles: 7, length: 3, exec: this.asl.absolutex.bind(this.asl) },

      //BCC
      BCC_REL: { name: "BCC", type: "relative", cycles: 2, length: 2, exec: this.branch.bcc.bind(this.branch) },

      //BCS
      BCS_REL: { name: "BCS", type: "relative", cycles: 2, length: 2, exec: this.branch.bcs.bind(this.branch) },

      //BEQ
      BEQ_REL: { name: "BEQ", type: "relative", cycles: 2, length: 2, exec: this.branch.beq.bind(this.branch) },

      //BIT
      BIT_ZRO: { name: "BIT", type: "zeropage", cycles: 3, length: 2, exec: this.bit.immediate.bind(this.bit) },
      BIT_ABS: { name: "BIT", type: "absolute", cycles: 4, length: 3, exec: this.bit.absolute.bind(this.bit) },

      //BEQ
      BMI_REL: { name: "BMI", type: "relative", cycles: 2, length: 2, exec: this.branch.bmi.bind(this.branch) },

      //BEQ
      BNE_REL: { name: "BNE", type: "relative", cycles: 2, length: 2, exec: this.branch.bne.bind(this.branch) },

      //BPL
      BPL_REL: { name: "BPL", type: "relative", cycles: 2, length: 2, exec: this.branch.bpl.bind(this.branch) },

      //BRK
      BRK_IMP: { name: "BRK", type: "implied", cycles: 7, length: 1, exec: noimp },

      //BVC
      BVC_REL: { name: "BVC", type: "relative", cycles: 2, length: 2, exec: this.branch.bvc.bind(this.branch) },

      //BVS
      BVS_REL: { name: "BVS", type: "relative", cycles: 2, length: 2, exec: this.branch.bvs.bind(this.branch) },

      //CLC
      CLC_IMP: { name: "CLC", type: "implied", cycles: 2, length: 1, exec: this.flags.clc.bind(this.flags) },

      //CLI
      CLI_IMP: { name: "CLI", type: "implied", cycles: 2, length: 1, exec: this.flags.cli.bind(this.flags) },

      //CLV
      CLV_IMP: { name: "CLV", type: "implied", cycles: 2, length: 1, exec: this.flags.clv.bind(this.flags) },

      //CLD
      CLD_IMP: { name: "CLD", type: "implied", cycles: 2, length: 1, exec: this.flags.clv.bind(this.flags) },

      //CMP
      CMP_IMM: { name: "CMP", type: "immediate", cycles: 2, length: 2, exec: this.cmp.immediate.bind(this.cmp) },
      CMP_ZRO: { name: "CMP", type: "zeropage", cycles: 3, length: 2, exec: this.cmp.zeropage.bind(this.cmp) },
      CMP_ZPX: { name: "CMP", type: "zeropage,x", cycles: 4, length: 2, exec: this.cmp.zeropagex.bind(this.cmp) },
      CMP_ABS: { name: "CMP", type: "absolute", cycles: 4, length: 3, exec: this.cmp.absolute.bind(this.cmp) },
      CMP_ABX: { name: "CMP", type: "absolute,x", cycles: 4, length: 3, exec: this.cmp.absolutex.bind(this.cmp) },
      CMP_ABY: { name: "CMP", type: "absolute,y", cycles: 4, length: 3, exec: this.cmp.absolutey.bind(this.cmp) },
      CMP_IDX: { name: "CMP", type: "indirect,x", cycles: 6, length: 2, exec: this.cmp.indirectx.bind(this.cmp) },
      CMP_IDY: { name: "CMP", type: "indirect,y", cycles: 5, length: 2, exec: this.cmp.indirecty.bind(this.cmp) },

      //CPX
      CPX_IMM: { name: "CPX", type: "immediate", cycles: 2, length: 2, exec: this.cpx.immediate.bind(this.cpx) },
      CPX_ZRO: { name: "CPX", type: "zeropage", cycles: 3, length: 2, exec: this.cpx.zeropage.bind(this.cpx) },
      CPX_ABS: { name: "CPX", type: "absolute", cycles: 4, length: 3, exec: this.cpx.absolute.bind(this.cpx) },

      //CPY
      CPY_IMM: { name: "CPY", type: "immediate", cycles: 2, length: 2, exec: this.cpy.immediate.bind(this.cpy) },
      CPY_ZRO: { name: "CPY", type: "zeropage", cycles: 3, length: 2, exec: this.cpy.zeropage.bind(this.cpy) },
      CPY_ABS: { name: "CPY", type: "absolute", cycles: 4, length: 3, exec: this.cpy.absolute.bind(this.cpy) },

      //DEC
      DEC_ZRO: { name: "DEC", type: "zeropage", cycles: 5, length: 2, exec: this.dec.zeropage.bind(this.dec) },
      DEC_ZPX: { name: "DEC", type: "zeropage,x", cycles: 6, length: 2, exec: this.dec.zeropagex.bind(this.dec) },
      DEC_ABS: { name: "DEC", type: "absolute", cycles: 6, length: 3, exec: this.dec.absolute.bind(this.dec) },
      DEC_ABX: { name: "DEC", type: "absolute,x", cycles: 7, length: 3, exec: this.dec.absolutex.bind(this.dec) },

      //DEX
      DEX_IMP: { name: "DEX", type: "implied", cycles: 2, length: 1, exec: this.dec.dex.bind(this.dec) },

      //DEY
      DEY_IMP: { name: "DEY", type: "implied", cycles: 2, length: 1, exec: this.dec.dey.bind(this.dec) },

      //EOR
      EOR_IMM: { name: "EOR", type: "immediate", cycles: 2, length: 2, exec: this.eor.immediate.bind(this.eor) },
      EOR_ZRO: { name: "EOR", type: "zeropage", cycles: 3, length: 2, exec: this.eor.zeropage.bind(this.eor) },
      EOR_ZPX: { name: "EOR", type: "zeropage,x", cycles: 4, length: 2, exec: this.eor.zeropagex.bind(this.eor) },
      EOR_ABS: { name: "EOR", type: "absolute", cycles: 4, length: 3, exec: this.eor.absolute.bind(this.eor) },
      EOR_ABX: { name: "EOR", type: "absolute,x", cycles: 4, length: 3, exec: this.eor.absolutex.bind(this.eor) },
      EOR_ABY: { name: "EOR", type: "absolute,y", cycles: 4, length: 3, exec: this.eor.absolutey.bind(this.eor) },
      EOR_INX: { name: "EOR", type: "indirect,x", cycles: 6, length: 2, exec: this.eor.indirectx.bind(this.eor) },
      EOR_INY: { name: "EOR", type: "indirect,y", cycles: 5, length: 2, exec: this.eor.indirecty.bind(this.eor) },

      //INC
      INC_ZRO: { name: "INC", type: "zeropage", cycles: 5, length: 2, exec: this.inc.zeropage.bind(this.inc) },
      INC_ZPX: { name: "INC", type: "zeropage,x", cycles: 6, length: 2, exec: this.inc.zeropagex.bind(this.inc) },
      INC_ABS: { name: "INC", type: "absolute", cycles: 6, length: 3, exec: this.inc.absolute.bind(this.inc) },
      INC_ABX: { name: "INC", type: "absolute,x", cycles: 7, length: 3, exec: this.inc.absolutex.bind(this.inc) },

      //INX
      INX_IMP: { name: "INX", type: "implied", cycles: 2, length: 1, exec: this.inc.inx.bind(this.inc) },

      //INY
      INY_IMP: { name: "INX", type: "implied", cycles: 2, length: 1, exec: this.inc.iny.bind(this.inc) },

      //JMP
      JMP_ABS: { name: "JMP", type: "absolute", cycles: 3, length: 3, exec: this.jmp.absolute.bind(this.jmp) },
      JMP_IND: { name: "JMP", type: "indirect", cycles: 5, length: 3, exec: this.jmp.indirect.bind(this.jmp) },

      //JSR
      JSR_ABS: { name: "JSR", type: "absolute", cycles: 6, length: 3, exec: this.stack.jsr.bind(this.stack) },

      //LDA
      LDA_IMM: { name: "LDA", type: "immediate", cycles: 2, length: 2, exec: this.lda.immediate.bind(this.lda) },
      LDA_ZRO: { name: "LDA", type: "zeropage", cycles: 3, length: 2, exec: this.lda.zeropage.bind(this.lda) },
      LDA_ZPX: { name: "LDA", type: "zeropage,x", cycles: 4, length: 2, exec: this.lda.zeropagex.bind(this.lda) },
      LDA_ABS: { name: "LDA", type: "absolute", cycles: 4, length: 3, exec: this.lda.absolute.bind(this.lda) },
      LDA_ABX: { name: "LDA", type: "absolute,x", cycles: 4, length: 3, exec: this.lda.absolutex.bind(this.lda) },
      LDA_ABY: { name: "LDA", type: "absolute,y", cycles: 4, length: 3, exec: this.lda.absolutey.bind(this.lda) },
      LDA_IDX: { name: "LDA", type: "indirect,x", cycles: 6, length: 2, exec: this.lda.indirectx.bind(this.lda) },
      LDA_IDY: { name: "LDA", type: "indirect,y", cycles: 5, length: 2, exec: this.lda.indirecty.bind(this.lda) },

      //LDX
      LDX_IMM: { name: "LDX", type: "immediate", cycles: 2, length: 2, exec: this.ldx.immediate.bind(this.ldx) },
      LDX_ZRO: { name: "LDX", type: "zeropage", cycles: 3, length: 2, exec: this.ldx.zeropage.bind(this.ldx) },
      LDX_ZPY: { name: "LDX", type: "zeropage,y", cycles: 4, length: 2, exec: this.ldx.zeropagey.bind(this.ldx) },
      LDX_ABS: { name: "LDX", type: "absolute", cycles: 4, length: 3, exec: this.ldx.absolute.bind(this.ldx) },
      LDX_ABY: { name: "LDX", type: "absolute,y", cycles: 4, length: 3, exec: this.ldx.absolutey.bind(this.ldx) },

      //LDY
      LDY_IMM: { name: "LDY", type: "immediate", cycles: 2, length: 2, exec: this.ldy.immediate.bind(this.ldy) },
      LDY_ZRO: { name: "LDY", type: "zeropage", cycles: 3, length: 2, exec: this.ldy.zeropage.bind(this.ldy) },
      LDY_ZPX: { name: "LDY", type: "zeropage,x", cycles: 4, length: 2, exec: this.ldy.zeropagex.bind(this.ldy) },
      LDY_ABS: { name: "LDY", type: "absolute", cycles: 4, length: 3, exec: this.ldy.absolute.bind(this.ldy) },
      LDY_ABX: { name: "LDY", type: "absolute,x", cycles: 4, length: 3, exec: this.ldy.absolutex.bind(this.ldy) },

      //LSR
      LSR_ACC: { name: "LSR", type: "accumulator", cycles: 2, length: 1, exec: this.lsr.accumulator.bind(this.lsr) },
      LSR_ZRO: { name: "LSR", type: "zeropage", cycles: 5, length: 2, exec: this.lsr.zeropage.bind(this.lsr) },
      LSR_ZPX: { name: "LSR", type: "zeropage,x", cycles: 6, length: 2, exec: this.lsr.zeropagex.bind(this.lsr) },
      LSR_ABS: { name: "LSR", type: "absolute", cycles: 6, length: 3, exec: this.lsr.absolute.bind(this.lsr) },
      LSR_ABX: { name: "LSR", type: "absolute,x", cycles: 7, length: 3, exec: this.lsr.absolutex.bind(this.lsr) },

      //NOP
      NOP_IMP: { name: "NOP", type: "implied", cycles: 2, length: 1, exec: noimp },

      //ORA
      ORA_IMM: { name: "ORA", type: "immediate", cycles: 2, length: 2, exec: this.ora.immediate.bind(this.ora) },
      ORA_ZRO: { name: "ORA", type: "zeropage", cycles: 3, length: 2, exec: this.ora.zeropage.bind(this.ora) },
      ORA_ZPX: { name: "ORA", type: "zeropage,x", cycles: 4, length: 2, exec: this.ora.zeropagex.bind(this.ora) },
      ORA_ABS: { name: "ORA", type: "absolute", cycles: 4, length: 3, exec: this.ora.absolute.bind(this.ora) },
      ORA_ABX: { name: "ORA", type: "absolute,x", cycles: 4, length: 3, exec: this.ora.absolutex.bind(this.ora) },
      ORA_ABY: { name: "ORA", type: "absolute,y", cycles: 4, length: 3, exec: this.ora.absolutey.bind(this.ora) },
      ORA_IDX: { name: "ORA", type: "indirect,x", cycles: 6, length: 2, exec: this.ora.indirectx.bind(this.ora) },
      ORA_IDY: { name: "ORA", type: "indirect,y", cycles: 5, length: 2, exec: this.ora.indirecty.bind(this.ora) },

      //PHA
      PHA_IMP: { name: "PHA", type: "implied", cycles: 3, length: 1, exec: this.stack.pha.bind(this.stack) },

      //PHP
      PHP_IMP: { name: "PHP", type: "implied", cycles: 3, length: 1, exec: this.stack.php.bind(this.stack) },

      //PHP
      PLA_IMP: { name: "PLA", type: "implied", cycles: 4, length: 1, exec: this.stack.pla.bind(this.stack) },

      //PHP
      PLP_IMP: { name: "PLP", type: "implied", cycles: 4, length: 1, exec: this.stack.plp.bind(this.stack) },

      //ROL
      ROL_ACC: { name: "ROL", type: "accumulator", cycles: 2, length: 1, exec: this.rol.accumulator.bind(this.rol) },
      ROL_ZRO: { name: "ROL", type: "zeropage", cycles: 5, length: 2, exec: this.rol.zeropage.bind(this.rol) },
      ROL_ZPX: { name: "ROL", type: "zeropage,x", cycles: 6, length: 2, exec: this.rol.zeropagex.bind(this.rol) },
      ROL_ABS: { name: "ROL", type: "absolute", cycles: 6, length: 3, exec: this.rol.absolute.bind(this.rol) },
      ROL_ABX: { name: "ROL", type: "absolute,x", cycles: 7, length: 3, exec: this.rol.absolutex.bind(this.rol) },

      //ROR
      ROR_ACC: { name: "ROR", type: "accumulator", cycles: 2, length: 1, exec: this.ror.accumulator.bind(this.ror) },
      ROR_ZRO: { name: "ROR", type: "zeropage", cycles: 5, length: 2, exec: this.ror.zeropage.bind(this.ror) },
      ROR_ZPX: { name: "ROR", type: "zeropage,x", cycles: 6, length: 2, exec: this.ror.zeropagex.bind(this.ror) },
      ROR_ABS: { name: "ROR", type: "absolute", cycles: 6, length: 3, exec: this.ror.absolute.bind(this.ror) },
      ROR_ABX: { name: "ROR", type: "absolute,x", cycles: 7, length: 3, exec: this.ror.absolutex.bind(this.ror) },

      //RTI
      RTI_IMP: { name: "RTI", type: "implied", cycles: 6, length: 1, exec: this.stack.rti.bind(this.stack) },

      //RTS
      RTS_IMP: { name: "RTS", type: "implied", cycles: 6, length: 1, exec: this.stack.rts.bind(this.stack) },

      //SBC
      SBC_IMM: { name: "SBC", type: "immediate", cycles: 2, length: 2, exec: this.sbc.immediate.bind(this.sbc) },
      SBC_ZRO: { name: "SBC", type: "zeropage", cycles: 3, length: 2, exec: this.sbc.zeropage.bind(this.sbc) },
      SBC_ZPX: { name: "SBC", type: "zeropage,x", cycles: 4, length: 2, exec: this.sbc.zeropagex.bind(this.sbc) },
      SBC_ABS: { name: "SBC", type: "absolute", cycles: 4, length: 3, exec: this.sbc.absolute.bind(this.sbc) },
      SBC_ABX: { name: "SBC", type: "absolute,x", cycles: 4, length: 3, exec: this.sbc.absolutex.bind(this.abc) },
      SBC_ABY: { name: "SBC", type: "absolute,y", cycles: 4, length: 3, exec: this.sbc.absolutey.bind(this.sbc) },
      SBC_IDX: { name: "SBC", type: "indirect,x", cycles: 6, length: 2, exec: this.sbc.indirectx.bind(this.sbc) },
      SBC_IDY: { name: "SBC", type: "indirect,y", cycles: 5, length: 2, exec: this.sbc.indirecty.bind(this.sbc) },

      //SEC
      SEC_IMP: { name: "SEC", type: "implied", cycles: 2, length: 1, exec: this.flags.sec.bind(this.flags) },

      //SED
      SED_IMP: { name: "SED", type: "implied", cycles: 2, length: 1, exec: this.flags.sed.bind(this.flags) },

      //SEI
      SEI_IMP: { name: "SEI", type: "implied", cycles: 2, length: 1, exec: this.flags.sei.bind(this.flags) },

      //STA
      STA_ZRO: { name: "STA", type: "zeropage", cycles: 3, length: 2, exec: this.sta.zeropage.bind(this.sta) },
      STA_ZPX: { name: "STA", type: "zeropage,x", cycles: 4, length: 2, exec: this.sta.zeropagex.bind(this.sta) },
      STA_ABS: { name: "STA", type: "absolute", cycles: 4, length: 3, exec: this.sta.absolute.bind(this.sta) },
      STA_ABX: { name: "STA", type: "absolute,x", cycles: 5, length: 3, exec: this.sta.absolutex.bind(this.sta) },
      STA_ABY: { name: "STA", type: "absolute,y", cycles: 5, length: 3, exec: this.sta.absolutey.bind(this.sta) },
      STA_INX: { name: "STA", type: "indirect,x", cycles: 6, length: 2, exec: this.sta.indirectx.bind(this.sta) },
      STA_INY: { name: "STA", type: "indirect,y", cycles: 6, length: 2, exec: this.sta.indirecty.bind(this.sta) },

      //STX
      STX_ZRO: { name: "STX", type: "zeropage", cycles: 3, length: 2, exec: this.stx.zeropage.bind(this.stx) },
      STX_ZRY: { name: "STX", type: "zeropage,y", cycles: 4, length: 2, exec: this.stx.zeropagey.bind(this.stx) },
      STX_ABS: { name: "STX", type: "absolute", cycles: 4, length: 3, exec: this.stx.absolute.bind(this.stx) },

      //STY
      STY_ZRO: { name: "STY", type: "zeropage", cycles: 3, length: 2, exec: this.sty.zeropage.bind(this.sty) },
      STY_ZPY: { name: "STY", type: "zeropage,x", cycles: 4, length: 2, exec: this.sty.zeropagey.bind(this.sty) },
      STY_ABS: { name: "STY", type: "absolute", cycles: 4, length: 3, exec: this.sty.absolute.bind(this.sty) },

      //TAX
      TAX_IMP: { name: "TAX", type: "implied", cycles: 2, length: 1, exec: this.transfer.tax.bind(this.transfer) },

      //TAY
      TAY_IMP: { name: "TAY", type: "implied", cycles: 2, length: 1, exec: this.transfer.tay.bind(this.transfer) },

      //TSX
      TSX_IMP: { name: "TSX", type: "implied", cycles: 2, length: 1, exec: this.transfer.tsx.bind(this.transfer) },

      //TXA
      TXA_IMP: { name: "TXA", type: "implied", cycles: 2, length: 1, exec: this.transfer.txa.bind(this.transfer) },

      //TXS
      TXS_IMP: { name: "TXS", type: "implied", cycles: 2, length: 1, exec: this.transfer.txs.bind(this.transfer) },

      //TYA
      TYA_IMP: { name: "TYA", type: "implied", cycles: 2, length: 1, exec: this.transfer.tya.bind(this.transfer) },
    }
  }
}

export { Operations }
