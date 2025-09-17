const express=require('express');
const app=express();
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const path = require('path');
const mongoose=require('mongoose')




app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, './public')))

mongoose.connect("mongodb://localhost:27017/login")
    .then(() => {
        console.log("Database connected")
    })
    .catch((err) => {
        console.log("Database Connection Failed", err)
    })

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
})

const User = mongoose.model("User", userSchema)



app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/home", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "home.html"));
});

app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "register.html"));
});

app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    const userexist= await User.findOne({email});
    if(userexist){
        return res.send(`
            <script>
            alert("User Already Exist ! Please Login ")
            window.location.href="/register.html";
            </script>`
        )
    }
    const hashedPassword = await bcrypt.hash(password, 10)
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save()
    res.send(`<script>alert("Registered Successfully "); 
        window.location.href="/home.html"
        </script>,`)

});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"))

});



app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email })
    if (!user) {
        return res.send(`
        <script>
        alert("User not Found");
        window.location.href="/login";
         </script>
    `)
 }
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
    return res.send(`
    <script>
      alert("Invalid Password");
      window.location.href = "/login";
    </script>
  `);
}
 
    res.send(`<script>alert("welcome !"); window.location.href="/home"</script>,`)
})





app.listen(2000,()=>{
    console.log("server running at 2000 port")
})

