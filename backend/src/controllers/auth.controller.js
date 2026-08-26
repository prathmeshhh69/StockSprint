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
module.exports={register}