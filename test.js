function getIndexForAttribute({ row, col }) {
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

  return { colAttr, rowAttr, idx, shift }
}


// for (let i = 0; i < 2; i++) {
//   for (let j = 0; j < 32; j++) {
//     console.log(getIndexForAttribute({ row: i + 1, col: j + 1 }))
//   }
// }


console.log(getIndexForAttribute({ row: 0 + 1, col: 0 + 1 }))

