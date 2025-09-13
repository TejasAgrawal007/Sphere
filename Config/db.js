const mongoose = require("mongoose")

const connection = () => {
    mongoose.connect("mongodb://localhost:27017/media")
        .then(() => {
            console.log("Connection Success!")
        })
}


connection()

if(!connection) console.log("Connection Failed!")

module.exports = connection;