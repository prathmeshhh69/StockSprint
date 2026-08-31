const jwt=require('jsonwebtoken')
const bcrypt=require('bcrypt')
const pool=require('../config/db')

async function register(req,res){
    const {name,username,email,password}=req.body

    if(!name || !username || !email || !password){
        return res.status(400).json({message:"Please provide all required fields"})
    }

    try{
        const isUserexist=await pool.query('SELECT * FROM users WHERE username=$1 OR email=$2',[username,email])

        if(isUserexist.rows.length>0){
            return res.status(400).json({
                message:"User with this username or email already exists"
            })
        }

        const hashedPassword=await bcrypt.hash(password,10)
        const userId=crypto.randomUUID()
        const result=await pool.query(
            `
            INSERT INTO users (
               id,
               name,
               username,
               email,
               password_hash
            )
               VALUES ($1,$2,$3,$4,$5)
               RETURNING
               id,
               name,
               username,
               email,
               wallet_balance,
               starting_balance,
               xp_points,
               current_level,
               created_at
            `,
            [userId,name,username,email,hashedPassword]
        );
         const user = result.rows[0];


        const token = jwt.sign(
            {
                userId: user.id,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d",
            }
        );
       res.cookie("token",token)
     
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                user,
                token,
            },
        });
    }catch(err){
        return res.status(500).json({
            message: "Internal server error",
            error: err.message,
        })
    }
}

async function loginUser(req, res) {
    const { email, username, password } = req.body;

    try {
        if ((!email && !username) || !password) {
            return res.status(400).json({
                message: "Email or username and password are required"
            });
        }

        const result = await pool.query(
            `
            SELECT
                id,
                name,
                username,
                email,
                password_hash,
                wallet_balance,
                starting_balance,
                xp_points,
                current_level,
                created_at
            FROM users
            WHERE email = $1 OR username = $2
            LIMIT 1
            `,
            [email || null, username || null]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        delete user.password_hash;

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "User logged in successfully",
            data: {
                user,
                token
            }
        });

    } catch (err) {
        console.error("Login error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

async function getMe(req,res){
    try{
        const userId=req.user.id
        const result=await pool.query(
            `SELECT id, name, username, email, wallet_balance, 
                    starting_balance, xp_points, current_level
             FROM users
             WHERE id=$1`,
            [userId]
        )

        return res.status(200).json({
            success:true,
            data:result.rows[0]
        })
    }catch(err){
        return res.status(500).json({
            message:"Internal server error"
        })
    }
}
module.exports={register,loginUser,getMe}