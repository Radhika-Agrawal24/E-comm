const mongoose= require('mongoose')

let ownerSchema= mongoose.Schema({
    
fullname:{
    type:String,
    minLength:3,

},
email:String,
password:String,
contact:Number,
product:{
    type:Array,
    default:[]
}

})
module.exports= mongoose.model("owner",ownerSchema)