var Transformer = require ("./transformer.js")
var Generator = require ("./generator.js")
var utils = require ("./utils.js")
var Gen2 = require ("./gen2.js")

// 开始超级拼装，代码不规范以后再改吧
class Finder {
  discrete = 1
  // 离散值(我英语不好所以记一下) 原配重**离散值
  constructor(dict) {
    this.tran = new Transformer(dict)
    this.tkz = this.tran.tkz
    // 分词器初始化后无法追加更改
    this.gen = new Generator()
    this.gen2 = new Gen2()
  }
  train(data) {
    this.tran.train(data)
    this.gen.train(this.tran)
    this.gen2.trainByMarkov(this.gen.trainedWord)
    return this
  }
  ask(question, randWord = false, debugs = {}) {
    if(!this.tkz) throw new Error("缺少参考数据")
    var words = this.tkz.parse(question)
    debugs.onPrase && (debugs.onPrase(words))
    if(randWord) {
      words = words.map(it => utils.rand(discrete(remove(this.tran.trainDataWithQuestion(it, words)), this.discrete)))
    } else {
      words = words.map(it => utils.sort(remove(this.tran.trainDataWithQuestion(it, words)))[0])
    }
    debugs.onThink && (debugs.onThink(words))
    return this.gen2.make(words.filter(it => it)) // filter过滤生词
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

/*
var dict = require ("./data/chinese_dict.json")
var data = require ("./data/train.json")


var ai = new Finder(dict)
ai.train(data)

console.log(ai.ask("你最近在干啥"))

var g2 = new Gen2()
g2.trainByMarkov(ai.gen.trainedWord)
console.log(g2.find("我", "吗"))
console.log(g2.find("去", "工作"))
console.log(g2.find("你"))
console.log(g2.make(["我", "爱", "吃", "米"]))
//console.log(g2.view.view)
// console.log(ai.gen.make(["我", "天", "去", "工作", "去"])) //训练数据没有单独的天这个词妈的
*/


module.exports = Finder