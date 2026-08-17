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
  
  var messageAi = document.createElement("div")
  messageAi.className = "message-ai"
  messageAi.textContent = "思考中。(同步思考 卡爆尼的手机)"
  chats.appendChild(messageAi)
  
  submit.setAttribute("disabled", 1)
  try {
    messageAi.textContent = ai.ask(input.value)
  } catch(err) {
    messageAi.textContent = err.toString()
  }
  submit.removeAttribute("disabled")
}