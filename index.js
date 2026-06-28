const express = require("express");
const { Client }  = require('pg');
const { Pool }  = require('pg');
const bcrypt = require("bcrypt");
const z = require("zod");
const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_1EPcLXhYpOe4@ep-blue-art-athryn3k-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
});

// pool.connect();

const app = express();
app.use(express.json());

const SignupSchema = z.object({
    username : z.string().min(3),
    password : z.string().min(6),
    email : z.email()
})

app.post("/signup", async (req,res) =>{
    const {data,success, error} = SignupSchema.safeParse(req.body);
    if(!success){
        res.status(403).json({
            message: "incorrect inputs",
            error:JSON.parse(error)
        });
        return;
    }

    const username = data.username;
    const email = data.email;
    const password = data.password;
    const hashedPass = await bcrypt.hash(password,10);
    const response = await pool.query(`INSERT INTO users (username,password,email) VALUES ($1, $2, $3) RETURNING id;`, [username, hashedPass, email]);
    
    
    res.json({
        message: "signup done",
        id: response.rows[0].id
    })

});
app.post("/signin", async (req,res) =>{
    const password = req.body.password;
    const email = req.body.email;
    const response = await pool.query(`SELECT * FROM users WHERE email=$1`,[email]);
    console.log(response);
    const userExists = response.rows[0];

    
    if(!userExists){
        res.status(404).json({
            message:"incorrect creds"
        })
    }else{
        const correctPass = await bcrypt.compare(password,userExists.password);
        if(correctPass){
            res.json({
                token: "dfkljnvjvdf"
            })
        }else{
            res.status(404).json({
            message:"incorrect creds"
        })
        }
    }

});

app.listen(3000);