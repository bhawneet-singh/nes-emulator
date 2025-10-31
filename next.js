function next(arr) {
  let i
  for (i = arr.length - 1; i >= 0; i--) {
    if (arr[i] > arr[i - 1]) {
      const tmp = arr[i]
      arr[i] = arr[i - 1]
      arr[i - 1] = tmp
      i++
      break
    }
  }

  i++
  const st = i
  for (i; i < arr.length; i++) {
    for (let j = st; j < arr.length; j++) {
      if (arr[j + 1] < arr[j]) {
        const tmp = arr[j + 1]
        arr[j + 1] = arr[i]
        arr[i] = tmp
      }
    }
  }

  return arr
}

//[1,2,3] done
//
//[1,2,3,1]
//[1,3,1,2]


console.log(next([1, 3, 2]))
