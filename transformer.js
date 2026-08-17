const Tokenizer = require("./tokenizer.js")

// 不懂Transformer架构瞎命名一个吧
class Transformer {
  data = [] // 分词后的数据，带词性，Map格式
  trained = new Map()
  // Key: 词汇，Value: type类型 where关联数据索引
  // 这样可以避免占用大量内存
  discrete = 2
  // 离散值(我英语不好所以记一下) 原配重**离散值
  constructor(dict) {
    this.tkz = new Tokenizer()
    this.tkz.train(dict)
  }
  compareQuestion(arr, where) {
    // 匹配内容相似度
    var target = this.data[where].q.map(it => it[0])
    return arr.filter(it => target.includes(it)).length
  }
  trainDataWithQuestion(word, question) {
    var data = this.trainData(word)
    var retv = {}
    for(let key in data) {
      let entry = data[key]
      let similar = []
      for(let index of entry.where)
        similar.push(entry.width * this.compareQuestion(question, index))
      retv[key] = similar.reduce((max, it) => it > max ? it : max, entry.width)
    }
    return retv
  }
  evaluateSyntax(strorarr) {
    var parsed = this.tkz.parse(typeof strorarr === "string"? strorarr : strorarr.join(""), true)
    var syntax = parsed.map(it => it[1])
    var conwhere = parsed
      .filter(it => this.trained.has(it[0]))
      .map(it => this.trained.get(it[0]).where)
    var contextQA = [], context = []
    for(let whereArray of conwhere)
      contextQA = contextQA.filter(it => !whereArray.includes(it)).concat(whereArray)
    contextQA = contextQA.map(it => this.data[it])
    for(let {q, a} of contextQA)
      context = context.concat([q, a])
    // data里有空数组
    var retvList = []
    for(let line of context) {
      let targetSyntax = line.map(it => it[1])
      retvList.push(Number ((compare(syntax, targetSyntax) / syntax.length).toFixed(3)))
    }
    return retvList.reduce((max, value) => value > max ? value : max, 0)
    function compare( arr1, arr2 ) {
      var similar = 0
      let tmpArr2 = [...arr2]
      for(let index in arr1) {
        // if(arr1[index] === arr2[index]) similar += 1
        // 扩散判断
        let tarIndex = tmpArr2.indexOf(arr1[index])
        let distance = Math.abs(tarIndex - index)
        tmpArr2[tarIndex] = void 0
        if(distance >= 0) {
          let value = 1 - distance * (1 / Math.ceil((arr2.length + arr1.length) / 2 / 10)).toFixed(3)
          // 10 为切割常量
          // 这里表示每个扩散匹配范围为数组平均长度切割成10份
          similar += value >= 0 ? value : 0
        }
      }
      return similar.toFixed(3)
    }
  }
  /*trainSyntax(string) {
    var parsed = this.tkz.parse(string, true)
    var syntax = parsed.map(it => it[1])
    var conwhere = parsed
      .filter(it => this.trained.has(it[0]))
      .map(it => this.trained.get(it[0]).where)
    var context = []
    for(let whereArray of conwhere)
      context = context.filter(it => whereArray.includes(it)).concat(whereArray)
    context = context.map(it => [it, this.data[it]])
    var retv = {}
    for(let [index, entry] of context)
      retv[index] = compare(syntax, entry.q.map(it => it[1]))
    return retv
    function compare( arr1, arr2 ) {
      var similar = 0
      for(let index in arr1) {
        if(arr1[index] === arr2[index]) similar += 1
        // 扩散判断
        let distance = arr2.indexOf(arr1[index]) - index
        if(distance > 0) {
          let value = 1 - distance * (1 / -5)
          similar += value >= 0 ? value : 0
        }
      }
      return similar
    }
  }*/
  trainData(word, range) {
    // 获取词权重
    // return {word: 配重}
    if(!this.trained.has(word)) return {[undefined]: {width: 0, where: []}}
    var where = this.trained.get(word).where
    var data =  where.filter(index => range ? range.includes(index) : true)
      .map(index => this.data[index])
    var enumFirst = {}
    for(let {q, a} of data) {
      // 漏斗式判断对应关系
      for(let word of a) {
        if(!enumFirst[word[0]])
          enumFirst[word[0]] = {width: 0, where}
        enumFirst[word[0]].width += 1
      }
    }
    return enumFirst
  }
  train(data) {
    // data Array{q: "问题", a: "答案"}
    for(let entry of data) {
      let question = this.tkz.parse(entry.q, true)
      let answer = this.tkz.parse(entry.a, true)
      let index = this.data.length
      this.data[index] = {q: question, a: answer}
      for(let word of question/*.concat(answer) 双向太复杂*/) {
        let {where} = this.trained.get(word[0]) || {where: []}
        this.trained.set(word[0], {type: word[1], where: where.concat([index])})
      }
    }
    return this
  }
}


module.exports = Transformer