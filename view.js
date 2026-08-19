class View {
  view = []
  dim = 0
  constructor (widthArray) {
    // [长，宽，高，...]
    this.view = new Array(widthArray[0])
    this.dim = widthArray.length
    this.width = widthArray
    this.draw(widthArray, this.view, 1)
  }
  draw(widthArray, mum, index) {
    if(widthArray[index]) {
      for(let i in mum.fill())
        mum[i] = new Array(widthArray[index])
      for(let child of mum)
        this.draw(widthArray, child, index + 1)
    } else mum.fill()
    return this
  }
  checkPos(position) {
    if(this.dim !== position.length)
      return false
    if(position.filter((it, i) => it >= this.width[i] || it < 0).length)
      return false
    return true
  }
  has(data, mum = this.view) {
    var check = typeof data === "function" ? data : (e) => e === data
    for(let entry of mum) {
      let has
      if(Array.isArray(entry)) {
        has = this.has(data, entry)
        if(has) return true
      } else if(check(entry)) return true
    }
    return false
  }
  get(position) {
    if(!this.checkPos(position))
      throw new TypeError("位置错误 " + position.join(","))
    var pwd = this.view
    for(let index of position)
      pwd = pwd[index]
    return pwd
  }
  set(position, data) {
    if(!this.checkPos(position))
      throw new TypeError("位置错误 " + position.join(","))
    var pwd = this.view
    for(let index of position.slice(0, -1))
      pwd = pwd[index]
    pwd[position.slice(-1)[0]] = data
    return this
  }
}

module.exports = View
