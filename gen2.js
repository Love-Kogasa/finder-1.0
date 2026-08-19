const View = require("./view")
const utils = require("./utils")

class Generator {
  view = new View([128, 128]) // y，x
  words = new Map()
  trainByMarkov(data, words) { // gen1的trainedWord
    var self = this
    var startWord = "我"
    var records = new Map()
    this.view.set([0,0], [startWord, 50])
    for(let y = 0; y < this.view.width[0]; y++) {
      for(let x = 0; x < this.view.width[1]; x++) {
        if(y === 0 && x === 0) continue;
        make(y, x)
      }
    }
    function randWord(around) {
      var arostr = around.join("-")
      var words = Array.from(data.keys()).filter(it => !(records.get(it) || []).includes(arostr) && it !== undefined)
      var word = words[parseInt(Math.random() * words.length)]
      records.set(word, (records.get(word) || []).concat(word))
      //console.log("Rand Result " + words.join(" | "))
      return word
    }
    function make(y, x) {
      var check = [[0, 1], [1, 0], [-1, 0], [0, -1]]
      var around = []
      check = check.map(it => {
        let pos = [y+it[0], x+it[1]]
        return self.view.checkPos(pos) ?
          (self.view.get(pos) && self.view.get(pos)[0]) ? pos : void 0
          : void 0
      }).filter(it => it).map(it => {
        let word = self.view.get(it)[0]
        around.push(word)
        let result = data.get(word)
        // console.log(it, self.view.get(it))
        if(result) {
          return result
        } else {
          return data.get(randWord(around))
        }
      })
      if(!check.length) {
        let word = randWord(around)
        self.words.set(word, (self.words.get(word) || []).concat([[y, x]]))
        return self.view.set([y, x], [word, 50])
      }
      var obj = utils.same(check)
      //if(!obj) console.log(check, obj, around)
      if(!Object.keys(obj).length) obj = check[0]
      // 找不到合适的词，一般数据不够会出现
      var keys = utils.sort(obj)
      for(let word of keys) {
        if(!(records.get(word) || []).includes(around.join("-"))) {
          console.log("ADD Word " + word + " Around [" + around.join("-") + "] With Keys [" + keys.join(",") + "] With Position " + [y, x].join(","))
          self.view.set([y, x], [word, obj[word]])
          // TODO 更好的放重复机制
          self.words.set(word, (self.words.get(word) || []).concat([[y, x]]))
          records.set(word, (records.get(word) || []).concat(around.join("-")))
          return;
        }
      }
      let word = randWord(around)
      // console.log("Rand Word Pos2 " + word)
      self.words.set(word, (self.words.get(word) || []).concat([[y, x]]))
      self.view.set([y, x], [word, 50])
    }
  }
  // TODO 由关键词生成句子
  find(start, endWord) {
    var posStart = this.words.get(start)
    var posEnd = this.words.get(endWord)
    var self = this
    var distances = []
    for(let start of posStart) {
      for(let end of posEnd) {
        let disY = end[0] - start[0], disX = end[1] - start[1]
        distances.push({
          start, end,
          distance: Math.sqrt((disY) ** 2 + (disX) ** 2), 
          // 数学还在攻击我(
          direction: (disX < 0 || disY < 0) ? -1 : 1,
          disY, disX
        })
      }
    }
    var {start, end, distance, disX, disY} = distances.reduce(
      (min, it) => it.direction > 0
        ? (
          min.direction < 0 ? it : (
            it.distance < min.distance
            ? it
            : min
          )
        ) : (
          it.distance < min.distance
          ? it
          : min
        )
    )
    var step = {}
    step.size = gcd(disX, disY)
    step.x = disX / step.size
    step.y = disY / step.size
    if(!step.size) return [endWord]
    var content = [], x = start[1], y = start[0]
    console.log(x, y, step, start, end)
    for(let move = 0; move <= step.size; move += step.size) {
      let to = {y: y + move*step.y, x: x + move*step.x}
      let walkY = (xfinished) => {
        let xChanged = false
        for(y; y < to.y; y++) {
          let add = this.view.get([y, x])[0]
          console.log("Y", add)
          if(add !== endWord && !add) {
            y -= 1, x += 1
            if(xfinished) xChanged = true
          } else {
            content.push(add)
          }
        }
        if(xfinished && xChanged) {
          walkX(true)
          xChanged = false
        }
      }
      walkY()
      let walkX = () => {
        let yChanged = false
        for(x; x < to.x; x++) {
          let add = this.view.get([y, x])[0]
          console.log("X", add)
          if(add !== endWord && !add) {
            x -= 1, y -= 1
            yChanged = true
          } else {
            content.push( add)
          }
        }
        if(yChanged) {
          walkY(true)
          yChanged = false
        }
      }
      walkX()
    }
    return content.concat(endWord || [])
    function gcd(a, b) {
      if (b === 0) return a;
      return gcd(b, a % b)
    }
  }
  make(words) {
    var line = []
    for(let i = 0; i < words.length; i ++)
      line = line.slice(0, -1).concat(this.find(words[i], words[i+1], [], true))
    return line.join("")
  }
}

module.exports = Generator