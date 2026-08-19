function rand(words) {
  let keyMap = new Map()
  let rand = ""
  let index = 1
  for(let word in words) {
    keyMap.set(index, word)
    rand += "".padEnd(words[word], String.fromCharCode(index++))
  }
  let result = keyMap.get(
    rand[Math.floor(Math.random()*rand.length)].charCodeAt()
  )
  return result === "undefined" ? undefined : result
}

function sort(words = {}) {
  return Object.keys(words).map(c => c === "undefined" ? undefined : c).sort((key1, key2) => words[key2] - words[key1])
}

function same(objs) {
  return objs.reduce((same, it) => {
    ret = {}
    for(let word in it) {
      if(same[word]) {
        ret[word] = (same[word] + it[word]) / 2
      }
    }
    return ret
  })
}

module.exports = {rand, sort, same}