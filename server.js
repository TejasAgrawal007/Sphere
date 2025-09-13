const express = require('express')
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser')
const db = require("./Config/db")
const userModel = require("./Models/user")
const postModel = require("./Models/post")
const app = express()
const port = 3000

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static("public"))
app.use(cookieParser())

app.set("view engine", "ejs")


app.get('/', (req, res) => {
    res.render('register')
})

app.get('/index', async (req, res) => {

    let allPost = await postModel.find().populate("user");

    res.render('index', { allPost })
})

app.get('/home', isLoggedIn, async (req, res) => {

    let user = await userModel.findOne({ email: req.user.email }).populate("posts");
    res.render('home', { user })
})

app.get('/login', (req, res) => {
    res.render('login')
})

app.post("/post", isLoggedIn, async (req, res) => {

    let { content } = req.body;
    let user = await userModel.findOne({ email: req.user.email })

    let post = await postModel.create({
        user: user._id,
        content
    })

    // make sure posts array exists
    if (!user.posts) {
        user.posts = [];
    }


    user.posts.push(post._id);
    await user.save();
    res.redirect("/home")
})


app.post("/register", async (req, res) => {

    let { username, email, password } = req.body;

    let user = await userModel.findOne({ email });

    if (user) {
        return res.status(500).send("User Already Exists!")
    }

    const hash = bcrypt.hashSync(password, 10);
    let newUser = await userModel.create({
        username,
        email,
        password: hash
    })
    const token = jwt.sign({ email: email, userid: newUser._id }, "shhh");
    res.cookie("token", token);


    res.redirect("/login")
})


app.post("/login", async (req, res) => {

    let { email, password } = req.body;

    let user = await userModel.findOne({ email });
    if (!user) return res.send("Something went wrong!");

    bcrypt.compare(password, user.password, (err, result) => {
        if (err) return res.send("Something went wrong!");

        if (result) {
            const token = jwt.sign({ email: email, userid: user._id }, "shhh");
            res.cookie("token", token);
            return res.redirect("/home")
        } else {
            return res.redirect("/login");
        }
    })
})

app.get("/logout", (req, res) => {
    res.cookie("token", "")
    res.redirect("/login")
})


function isLoggedIn(req, res, next) {
    const token = req.cookies.token;

    if (!token) return res.redirect("/login");

    try {
        const decoded = jwt.verify(token, "shhh");
        req.user = decoded;
        next();
    } catch (error) {
        res.redirect("/login")
    }
}


app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})
