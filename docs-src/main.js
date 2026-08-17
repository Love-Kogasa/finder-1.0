var dict = require ("../data/chinese_dict.json")
var data = require ("../data/train.json")
var Finder = require("..")

var ai = new Finder(dict)
ai.train(data)

var chats = document.getElementById("chats")
var input = document.getElementById("input")
var submit = document.getElementById("submit")

submit.onclick = () => {
  var messageUser = document.createElement("div")
  messageUser.className = "message-human"
  messageUser.textContent = input.value
  chats.appendChild(messageUser)
  
  var messageThinking = document.createElement("div")
  messageThinking.className = "message-thinking"
  messageThinking.innerHTML = "正在解码用户消息"
  chats.appendChild(messageThinking)
  
  var messageAi = document.createElement("div")
  messageAi.className = "message-ai"
  messageAi.textContent = "思考中。(同步思考 卡爆尼的手机)"
  chats.appendChild(messageAi)
  
  submit.setAttribute("disabled", 1)
  try {
    messageAi.textContent = ai.ask(input.value, false, {
      onParse(words) {
        messageThinking.innerHTML += "<br>用户消息解码成功<br>正在尝试寻找回复关键词"
      },
      onThink(words) {
        messageThinking.innerHTML += "<br>回复大方向(关键词)已找到(并去重)<br>" + words.filter((it, i, arr) => arr.indexOf(it) === i).map(it => it ? it : "<font color=red>未知词汇</font>").join(" ") + "<br>(未知词汇表示训练数据中未涉及对应词汇)<br>正在尝试合成自然语言"
      }
    })
  } catch(err) {
    messageAi.textContent = err.toString()
  }
  submit.removeAttribute("disabled")
}