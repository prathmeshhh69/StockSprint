require('dotenv').config()
const app=require('./src/app')

const pool=require('./src/config/db')
const testConnection = async () => {
    try {
const result = await pool.query(`
    SELECT NOW();
`);

console.log("PostgreSQL connection successful:");
    } catch (error) {
        console.error("PostgreSQL connection failed:", error);
    }
};

testConnection();
const PORT= process.env.PORT || 5000
app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`)
})