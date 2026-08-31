const jwt=require('jsonwebtoken')
const pool=require('../config/db')

async function authenticate(req,res,next){
    const token=req.cookies.token;

    if(!token){
        return res.status(403).json({
            message:"Token is missing, Unauthorised"
        })
    }
    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        const result = await pool.query(
            `SELECT id, name, username, email, wallet_balance, 
                    starting_balance, xp_points, current_level
             FROM users
             WHERE id = $1`,
            [decoded.userId]
        );
        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }
        req.user=result.rows[0];
        next();
    }catch(err){
        return res.status(500).json({
            message:"Internal server error"
        })
    }
}

module.exports={authenticate}