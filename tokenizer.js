class Tokenizer {
  words = new Map()
  chars = new Map()
  unknownType = "noun"
  maxLength = 1
  train(dataArray) {
    this.words = new Map(dataArray)
    this.chars = new Map(dataArray.map(it => {
      this.maxLength < it[0].length && (this.maxLength = it[0].length);
      return it[0]
    }).join("").split("").map(it => [it, this.unknownType]))
  }
  parse(string, withType = false) {
    var ret = []
    this.each(string, this.maxLength,
      it => this.words.has(it)
    , it => (it.trim()) && ret.push(withType? [it, this.words.get(it)] : it)
    , it => ret.push(withType? [it, this.unknownType] : it)) 
    return ret
  }
  each(string, max, callback, callback2, onUnknow) {
    let it
    for(let c = max; c >= 1; c--) {
      if(callback(it = string.slice(0, c))) {
        callback2(it)
        this.each(string.slice(c), max, callback, callback2, onUnknow)
        return this;
      }
    }
    if(it = string.slice(1)) {
      onUnknow(string.slice(0, 1))
      this.each(it, max, callback, callback2, onUnknow)
    } else return this;
  }
}

module.exports = Tokenizer