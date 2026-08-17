var Transformer = require ("./transformer.js")
var Generator = require ("./generator.js")
var utils = require ("./utils.js")

// 开始超级拼装，代码不规范以后再改吧
class Finder {
  discrete = 1
  // 离散值(我英语不好所以记一下) 原配重**离散值
  constructor(dict) {
    this.tran = new Transformer(dict)
    this.tkz = this.tran.tkz
    // 分词器初始化后无法追加更改
    this.gen = new Generator()
  }
  train(data) {
    this.tran.train(data)
    this.gen.train(this.tran)
    return this
  }
  ask(question, randWord = false) {
    if(!this.tkz) throw new Error("缺少参考数据")
    var words = this.tkz.parse(question)
    if(randWord) {
      words = words.map(it => utils.rand(discrete(remove(this.tran.trainData(it)), this.discrete)))
    } else {
      words = words.map(it => utils.sort(remove(this.tran.trainData(it)))[0])
    }
    console.log(words)
    return this.gen.make(words)
    function remove(obj) {
      var ret = {...obj}
      for(let symbol of ["，", "。", "？", "！", ",", ".", "?", "!"])
        if(ret[symbol]) ret[symbol] =0
      return ret
    }
    function discrete(obj, arg) {
      var ret = {...obj}
      for(let key in obj)
        if(typeof obj[key] === "number")
          ret[key] = obj[key] ** arg
      return ret
    }
  }
}

module.exports = Finder