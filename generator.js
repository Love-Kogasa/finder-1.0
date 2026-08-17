var utils = require ("./utils.js")

class Generator {
  trainedWord = new Map()
  trainedSyntax = new Map()
  train(tran) {
    let data = tran.data
    this._evaluate = tran.evaluateSyntax.bind(tran)
    let write = (word, nextWord = [void 0, "END"]) => {
      let it = this.trainedWord.get(word[0]) || {}
      it[nextWord[0]] = (it[nextWord[0]] || 0) + 1
      this.trainedWord.set(word[0], it)
      it = this.trainedSyntax.get(word[1]) || {}
      it[nextWord[1]] = (it[nextWord[1]] || 0) + 1
      this.trainedSyntax.set(word[1], it)
    }
    for(let {q, a} of data) {
      each(q, write)
      each(a, write)
    }
    return this
    function each(tkzarr, callback) {
      for(let i in tkzarr) {
        // console.log(typeof i) // string
        i = parseInt(i)
        let word = tkzarr[i]
        let nextWord = tkzarr[i+1]
        callback(word, nextWord)
      }
    }
  }
  evaluate(arr) {
    // test，太长直接舍弃
    if(arr.length > 50) return 0.05
    return this._evaluate(arr)
  }
  // 随机化定位，随机性高但容易卡死，好吧现在没用了
  next(word, ignore = [], history = []) {
    var words = this.trainedWord.get(word)
    for(let one of ignore)
      words[one] && (words[one] = 0)
    var next = utils.rand(words)
    if(next) {
      return this.next(next, ignore, history.concat(next))
    } else {
      return history.concat(word)
    }
  }
  // 遍历定位，结果一般固定
  find(start, end, history = [], debug) {
    var words = utils.sort(this.trainedWord.get(start))
      .filter(it => !history.includes(it))
    var results = []
    history.push(start)
    if(end) {
      for(let word of words) {
        if(word) {
          if(word === end) {
            let result = history.concat(end)
            results.push([result, this.evaluate(result)])
          } else {
            let result = this.find(word, end, history)
            if(result) results.push([result, this.evaluate(result)])
          }
        } else return void 0
      }
    } else {
      if(!start) return history
      return this.find(words[0], end, history)
    }
    if(results.length) {
      return results.reduce((max, it) => (it[1] || 0) > max[1] ? it: max)[0]
    } else return void 0
  }
  make(words) {
    var line = []
    for(let i = 0; i < words.length; i ++)
      line = line.slice(0, -1).concat(this.find(words[i], words[i+1], [], true))
    return line.join("")
  }
}

module.exports = Generator